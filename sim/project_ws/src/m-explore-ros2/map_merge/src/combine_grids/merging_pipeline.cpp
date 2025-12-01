/*********************************************************************
 *
 * Software License Agreement (BSD License)
 *
 *  Copyright (c) 2015-2016, Jiri Horner.
 *  Copyright (c) 2021, Carlos Alvarez.
 *  All rights reserved.
 *
 *  Redistribution and use in source and binary forms, with or without
 *  modification, are permitted provided that the following conditions
 *  are met:
 *
 *   * Redistributions of source code must retain the above copyright
 *     notice, this list of conditions and the following disclaimer.
 *   * Redistributions in binary form must reproduce the above
 *     copyright notice, this list of conditions and the following
 *     disclaimer in the documentation and/or other materials provided
 *     with the distribution.
 *   * Neither the name of the Jiri Horner nor the names of its
 *     contributors may be used to endorse or promote products derived
 *     from this software without specific prior written permission.
 *
 *  THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
 *  "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
 *  LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS
 *  FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE
 *  COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT,
 *  INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING,
 *  BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
 *  LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 *  CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT
 *  LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN
 *  ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 *  POSSIBILITY OF SUCH DAMAGE.
 *
 *********************************************************************/

#include <combine_grids/grid_compositor.h>
#include <combine_grids/grid_warper.h>
#include <combine_grids/merging_pipeline.h>
#include <rclcpp/rclcpp.hpp>
#include <rcpputils/asserts.hpp>

#include <opencv2/stitching/detail/matchers.hpp>
#include <opencv2/stitching/detail/motion_estimators.hpp>
#include <cmath>

#include "estimation_internal.h"

namespace combine_grids
{
bool MergingPipeline::estimateTransforms(rclcpp::Logger logger,
                                         FeatureType feature_type,
                                         double confidence)
{
  std::vector<cv::detail::ImageFeatures> image_features;
  std::vector<cv::detail::MatchesInfo> pairwise_matches;
  std::vector<cv::detail::CameraParams> transforms;
  std::vector<int> good_indices;
  // TODO investigate value translation effect on features
  auto finder = internal::chooseFeatureFinder(feature_type);
  cv::Ptr<cv::detail::FeaturesMatcher> matcher =
      cv::makePtr<cv::detail::AffineBestOf2NearestMatcher>();
  cv::Ptr<cv::detail::Estimator> estimator =
      cv::makePtr<cv::detail::AffineBasedEstimator>();
  cv::Ptr<cv::detail::BundleAdjusterBase> adjuster =
      cv::makePtr<cv::detail::BundleAdjusterAffinePartial>();

  if (images_.empty()) {
    return true;
  }

  if (has_stable_transforms_) {
    // RCLCPP_DEBUG(logger, "[estimateTransforms] stable transforms already found, skipping estimation");
    return true;
  }

  /* find features in images */
  RCLCPP_DEBUG(logger, "[estimateTransforms] computing features");
  image_features.reserve(images_.size());
  for (const cv::Mat& image : images_) {
    image_features.emplace_back();
    if (!image.empty()) {
#if CV_VERSION_MAJOR >= 4
      cv::detail::computeImageFeatures(finder, image, image_features.back());
#else
      (*finder)(image, image_features.back());
#endif
    }
  }
  finder = {};

  /* find corespondent features */
  RCLCPP_DEBUG(logger, "[estimateTransforms] pairwise matching features");
  
  // Check if we have enough features to proceed with matching
  // The crash happens in runKnnSearch_ when knn > index_->size()
  // AffineBestOf2NearestMatcher uses knn=2 by default (BestOf2Nearest)
  // So we need at least 2 features in the images being matched against.
  // However, the matcher iterates over all pairs. If one image has < 2 features, 
  // matching against it might crash if the implementation doesn't check.
  
  bool enough_features = true;
  size_t idx = 0;
  for (const auto& feat : image_features) {
    if (feat.keypoints.size() < 2) {
      // Not enough features in this image to be a target for 2-NN matching
      // This might cause the crash in OpenCV's flann matcher
      // We should probably skip matching or handle it gracefully.
      // But since we can't easily skip just one pair in the standard matcher call,
      // we might need to be conservative.
      // Actually, let's just warn and return true (no transform found yet)
      // instead of crashing.
      RCLCPP_WARN_THROTTLE(logger, *rclcpp::Clock::make_shared(), 60000, 
          "[estimateTransforms] Map %lu (size %dx%d) has %lu features. Not enough...", 
          idx,
          images_[idx].cols,
          images_[idx].rows,
          feat.keypoints.size());
      enough_features = false;
      break;
    }
    idx++;
  }

  if (!enough_features) {
    // If we can't match, we can't estimate transforms.
    // But we might want to publish *something* if requested.
    // For now, let's just return true (success, but no transforms found/updated)
    // effectively keeping previous transforms or identity if none.
    
    // If we want to force identity when no features are found (to show maps on top of each other)
    if (transforms_.empty()) {
        transforms_.resize(images_.size());
        
        double max_width = 0;
        for (const auto& img : images_) { if (img.cols > max_width) max_width = static_cast<double>(img.cols); }
        if (max_width == 0) max_width = 100.0;

        for (size_t i = 0; i < images_.size(); ++i) {
            // Initialize with a large offset to separate maps (Island mode)
            // instead of stacking them on top of each other.
            // This allows exploration without false obstacles from other maps.
            // Offset is in pixels.
            // We shift along X axis.
            transforms_[i] = cv::Mat::eye(3, 3, CV_64F);
            transforms_[i].at<double>(0, 2) = i * (max_width * 1.5); 
        }
    }
    return true;
  }

  (*matcher)(image_features, pairwise_matches);
  matcher = {};

#ifndef NDEBUG
  internal::writeDebugMatchingInfo(images_, image_features, pairwise_matches);
#endif

  /* use only matches that has enough confidence. leave out matches that are not
   * connected (small components) */
  good_indices = cv::detail::leaveBiggestComponent(
      image_features, pairwise_matches, static_cast<float>(confidence));

  // no match found. try set first non-empty grid as reference frame. we try to
  // avoid setting empty grid as reference frame, in case some maps never
  // arrive. If all is empty just set null transforms.
  if (good_indices.size() == 1) {
    if (!has_stable_transforms_) {
      transforms_.clear();
      transforms_.resize(images_.size());

      double max_width = 0;
      for (const auto& img : images_) { if (img.cols > max_width) max_width = static_cast<double>(img.cols); }
      if (max_width == 0) max_width = 100.0;

      for (size_t i = 0; i < images_.size(); ++i) {
        transforms_[i] = cv::Mat::eye(3, 3, CV_64F);
        transforms_[i].at<double>(0, 2) = i * (max_width * 1.5);
      }
      // RCLCPP_INFO_THROTTLE(logger, *rclcpp::Clock::make_shared(), 60000, "[estimateTransforms] No match yet, using separated transforms (islands)");
      // RCLCPP_INFO(logger, "[estimateTransforms] No match yet, using separated transforms (islands)");
    } else {
      RCLCPP_INFO(logger, "[estimateTransforms] Lost matches, keeping previous stable transforms");
    }
    return true;
  }

  // Experimental: should we keep only the best confidence match overall?
  bool max_confidence_achieved_surpassed = false;
  for (auto &match_info : pairwise_matches) {
    RCLCPP_INFO(logger, "[estimateTransforms] match info: %f", match_info.confidence);
    if (match_info.confidence > max_confidence_achieved_){
      max_confidence_achieved_surpassed = true;
      max_confidence_achieved_ = match_info.confidence;
    }
  }
  if (!max_confidence_achieved_surpassed) {
    RCLCPP_INFO(logger, "[estimateTransforms] Max confidence achieved not surpassed, not using matching");
    return false;
  }
  else
    RCLCPP_INFO(logger, "[estimateTransforms] Max confidence achieved surpassed, optimizing");

  /* estimate transform */
  RCLCPP_DEBUG(logger, "[estimateTransforms] calculating transforms in global reference frame");
  // note: currently used estimator never fails
  if (!(*estimator)(image_features, pairwise_matches, transforms)) {
    return false;
  }

  /* levmarq optimization */
  // openCV just accepts float transforms
  for (auto& transform : transforms) {
    transform.R.convertTo(transform.R, CV_32F);
  }
  RCLCPP_DEBUG(logger, "[estimateTransforms] optimizing global transforms");
  adjuster->setConfThresh(confidence);
  if (!(*adjuster)(image_features, pairwise_matches, transforms)) {
    RCLCPP_WARN(logger, "[estimateTransforms] Bundle adjusting failed. Could not estimate transforms.");
    return false;
  }

  transforms_.clear();
  transforms_.resize(images_.size());
  
  double max_width = 0;
  for (const auto& img : images_) { if (img.cols > max_width) max_width = static_cast<double>(img.cols); }
  if (max_width == 0) max_width = 100.0;

  // Initialize all with offsets (Island mode)
  for (size_t k = 0; k < images_.size(); ++k) {
      transforms_[k] = cv::Mat::eye(3, 3, CV_64F);
      transforms_[k].at<double>(0, 2) = k * (max_width * 1.5);
  }

  size_t i = 0;
  for (auto& j : good_indices) {
    // we want to work with transforms as doubles
    transforms[i].R.convertTo(transforms_[static_cast<size_t>(j)], CV_64F);
    ++i;
  }
  has_stable_transforms_ = true;
  return true;
}

// checks whether given matrix is an identity, i.e. exactly appropriate Mat::eye
static inline bool isIdentity(const cv::Mat& matrix)
{
  if (matrix.empty()) {
    return false;
  }
  cv::MatExpr diff = matrix != cv::Mat::eye(matrix.size(), matrix.type());
  return cv::countNonZero(diff) == 0;
}

nav_msgs::msg::OccupancyGrid::SharedPtr MergingPipeline::composeGrids(rclcpp::Logger logger)
{
  // for checking states. Throws a rcpputils::IllegalStateException if the condition fails.
  rcpputils::check_true(images_.size() == transforms_.size());
  rcpputils::check_true(images_.size() == grids_.size());

  if (images_.empty()) {
    return nullptr;
  }

  RCLCPP_DEBUG(logger, "[composeGrids] warping grids");
  internal::GridWarper warper;
  std::vector<cv::Mat> imgs_warped;
  imgs_warped.reserve(images_.size());
  std::vector<cv::Rect> rois;
  rois.reserve(images_.size());

  for (size_t i = 0; i < images_.size(); ++i) {
    if (!transforms_[i].empty() && !images_[i].empty()) {
      imgs_warped.emplace_back();
      rois.emplace_back(
          warper.warp(images_[i], transforms_[i], imgs_warped.back()));
    }
  }

  if (imgs_warped.empty()) {
    return nullptr;
  }

  RCLCPP_DEBUG(logger, "[composeGrids] compositing result grid");
  nav_msgs::msg::OccupancyGrid::SharedPtr result;
  internal::GridCompositor compositor;
  result = compositor.compose(imgs_warped, rois);

  // set correct resolution to output grid. use resolution of identity (works
  // for estimated transforms), or any resolution (works for know_init_positions)
  // - in that case all resolutions should be the same.
  float any_resolution = 0.0;
  for (size_t i = 0; i < transforms_.size(); ++i) {
    // check if this transform is the reference frame
    if (isIdentity(transforms_[i])) {
      result->info.resolution = grids_[i]->info.resolution;
      break;
    }
    if (grids_[i]) {
      any_resolution = grids_[i]->info.resolution;
    }
  }
  if (result->info.resolution <= 0.f) {
    result->info.resolution = any_resolution;
  }

  // set grid origin to its centre
  result->info.origin.position.x =
      -(result->info.width / 2.0) * double(result->info.resolution);
  result->info.origin.position.y =
      -(result->info.height / 2.0) * double(result->info.resolution);
  result->info.origin.orientation.w = 1.0;

  return result;
}

std::vector<geometry_msgs::msg::Transform> MergingPipeline::getTransforms() const
{
  std::vector<geometry_msgs::msg::Transform> result;
  result.reserve(transforms_.size());

  for (size_t i = 0; i < transforms_.size(); ++i) {
    const cv::Mat &transform = transforms_[i];
    geometry_msgs::msg::Transform ros_transform;

    // 1) Si la matrice est vide → transform "invalide"
    if (transform.empty()) {
      result.emplace_back();  // transform par défaut (tout à 0)
      continue;
    }

    rcpputils::require_true(transform.type() == CV_64F);

    // 2) Garde-fou : détecter les NaN dans la matrice
    bool has_nan = false;
    for (int r = 0; r < transform.rows && !has_nan; ++r) {
      for (int c = 0; c < transform.cols; ++c) {
        if (std::isnan(transform.at<double>(r, c))) {
          has_nan = true;
          break;
        }
      }
    }

    if (has_nan) {
      // On logge et on met une transform identité pour ne pas casser TF
      RCLCPP_WARN(
        rclcpp::get_logger("merging_pipeline"),
        "[getTransforms] NaN detected in transform matrix %zu, using identity", i);

      ros_transform.translation.x = 0.0;
      ros_transform.translation.y = 0.0;
      ros_transform.translation.z = 0.0;
      ros_transform.rotation.w = 1.0;
      ros_transform.rotation.x = 0.0;
      ros_transform.rotation.y = 0.0;
      ros_transform.rotation.z = 0.0;

      result.push_back(ros_transform);
      continue;
    }

    // 3) Traduction (en mètres)
    double resolution = 0.05;  // fallback
    if (i < grids_.size() && grids_[i]) {
      resolution = grids_[i]->info.resolution;
    }

    ros_transform.translation.x = transform.at<double>(0, 2) * resolution;
    ros_transform.translation.y = transform.at<double>(1, 2) * resolution;
    ros_transform.translation.z = 0.0;

    // 4) Rotation 2D → Yaw → Quaternion
    double a = transform.at<double>(0, 0);  // ≈ cos(theta)
    double b = transform.at<double>(1, 0);  // ≈ sin(theta)

    // Garde-fou : si a ou b sont NaN (au cas où) → identité
    if (std::isnan(a) || std::isnan(b)) {
      RCLCPP_WARN(
        rclcpp::get_logger("merging_pipeline"),
        "[getTransforms] NaN in rotation part for transform %zu, forcing identity rotation", i);

      ros_transform.rotation.w = 1.0;
      ros_transform.rotation.x = 0.0;
      ros_transform.rotation.y = 0.0;
      ros_transform.rotation.z = 0.0;

      result.push_back(ros_transform);
      continue;
    }

    // Angle yaw en 2D
    double theta = std::atan2(b, a);  // plus stable que les formules avec sqrt

    double half = 0.5 * theta;
    double w = std::cos(half);
    double z = std::sin(half);

    // Dernier garde-fou
    if (std::isnan(w) || std::isnan(z)) {
      RCLCPP_WARN(
        rclcpp::get_logger("merging_pipeline"),
        "[getTransforms] NaN in quaternion for transform %zu, forcing identity rotation", i);
      w = 1.0;
      z = 0.0;
    }

    ros_transform.rotation.w = w;
    ros_transform.rotation.x = 0.0;
    ros_transform.rotation.y = 0.0;
    ros_transform.rotation.z = z;

    result.push_back(ros_transform);
  }

  return result;
}

}  // namespace combine_grids
