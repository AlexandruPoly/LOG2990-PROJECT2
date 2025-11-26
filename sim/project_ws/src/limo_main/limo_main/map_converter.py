import rclpy
from rclpy.node import Node
from rclpy.duration import Duration
from tf2_ros import Buffer, TransformListener, LookupException, ConnectivityException, ExtrapolationException
from geometry_msgs.msg import PoseStamped
import tf2_geometry_msgs
import math

from nav_msgs.msg import OccupancyGrid

class MultiRobotGoalConverter(Node):
    def __init__(self):
        super().__init__('multi_robot_goal_converter')
        
        # Declare parameters to allow switching robots and frames
        self.declare_parameter('target_robot', 'all')  # Options: 'all', 'limo1', 'limo2'
        self.declare_parameter('limo1_frame', 'limo1/map')
        self.declare_parameter('limo2_frame', 'limo2/map')
        
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
        self.subscription = self.create_subscription(
            PoseStamped,
            '/goal_pose',
            self.goal_callback,
            10)
            
        # Subscribe to the merged map to check for origin offsets
        self.map_sub = self.create_subscription(
            OccupancyGrid,
            '/map',
            self.map_callback,
            10)
        self.merged_map_origin = None

        # Subscribe to robot local maps to get their origins
        self.limo1_map_sub = self.create_subscription(OccupancyGrid, '/limo1/map', self.limo1_map_callback, 10)
        self.limo2_map_sub = self.create_subscription(OccupancyGrid, '/limo2/map', self.limo2_map_callback, 10)
        self.limo1_origin = None
        self.limo2_origin = None

        self.limo1_pub = self.create_publisher(PoseStamped, '/limo1/goal_pose', 10)
        self.limo2_pub = self.create_publisher(PoseStamped, '/limo2/goal_pose', 10)
        
        self.get_logger().info('MultiRobotGoalConverter initialized. Listening on /goal_pose')

    def map_callback(self, msg):
        if self.merged_map_origin is None:
            self.merged_map_origin = msg.info.origin
            self.get_logger().info(f"Merged Map Origin received: x={self.merged_map_origin.position.x}, y={self.merged_map_origin.position.y}")

    def limo1_map_callback(self, msg):
        if self.limo1_origin is None:
            self.limo1_origin = msg.info.origin
            self.get_logger().info(f"Limo1 Map Origin received: x={self.limo1_origin.position.x}, y={self.limo1_origin.position.y}")

    def limo2_map_callback(self, msg):
        if self.limo2_origin is None:
            self.limo2_origin = msg.info.origin
            self.get_logger().info(f"Limo2 Map Origin received: x={self.limo2_origin.position.x}, y={self.limo2_origin.position.y}")

    def goal_callback(self, msg):
        self.get_logger().info(f'Received goal in frame: {msg.header.frame_id}')
        
        # Get current parameter values
        target_robot = self.get_parameter('target_robot').get_parameter_value().string_value
        limo1_frame = self.get_parameter('limo1_frame').get_parameter_value().string_value
        limo2_frame = self.get_parameter('limo2_frame').get_parameter_value().string_value

        if target_robot == 'all' or target_robot == 'limo1':
            self.convert_and_publish(msg, limo1_frame, self.limo1_pub, self.limo1_origin)
        
        if target_robot == 'all' or target_robot == 'limo2':
            self.convert_and_publish(msg, limo2_frame, self.limo2_pub, self.limo2_origin)

    def convert_and_publish(self, pose, target_frame, publisher, local_origin=None):
        try:
            # We want to convert FROM pose.header.frame_id (e.g. 'world') TO target_frame (e.g. 'limo1/map')
            # m-explore publishes the transform FROM robot_map TO world (T_world_robot).
            # We want to manually implement the inverse: T_robot_world = (T_world_robot)^-1
            
            # 1. Get the forward transform (Robot -> World) that m-explore calculates
            # Note: We use the frame_id from the pose as 'target' in lookup because we want the transform 
            # that describes the robot frame expressed in the world frame.
            # T_world_robot: translation and rotation of robot frame in world frame.
            t_forward = self.tf_buffer.lookup_transform(pose.header.frame_id, target_frame, rclpy.time.Time())
            
            tx = t_forward.transform.translation.x
            ty = t_forward.transform.translation.y
            
            # Extract Yaw from quaternion
            q = t_forward.transform.rotation
            theta = math.atan2(2.0 * (q.w * q.z + q.x * q.y), 1.0 - 2.0 * (q.y * q.y + q.z * q.z))
            
            self.get_logger().info(f'Forward Transform ({target_frame} -> {pose.header.frame_id}): tx={tx:.2f}, ty={ty:.2f}, theta={theta:.2f}')
            
            if abs(tx) < 0.001 and abs(ty) < 0.001 and abs(theta) < 0.001:
                self.get_logger().warn("Transform is Identity (0,0,0). Map merge likely hasn't found a match yet.")

            # 2. Implement the Reverse Operation (World -> Robot)
            # P_robot = R_inv * (P_world - T)
            # R_inv is rotation by -theta
            
            # Input Point
            px = pose.pose.position.x
            py = pose.pose.position.y
            
            # Input Orientation
            pq = pose.pose.orientation
            ptheta = math.atan2(2.0 * (pq.w * pq.z + pq.x * pq.y), 1.0 - 2.0 * (pq.y * pq.y + pq.z * pq.z))
            
            # Apply Inverse Transform
            dx = px - tx
            dy = py - ty
            
            new_x = math.cos(theta) * dx + math.sin(theta) * dy
            new_y = -math.sin(theta) * dx + math.cos(theta) * dy
            new_theta = ptheta - theta
            
            # 3. Apply Origin Correction if available
            # The TF from map_merge likely aligns the GRIDS (pixels), ignoring the local map's origin offset.
            # The local map frame is shifted by local_origin relative to the grid corner.
            # So we need to add this origin to get the coordinate in the actual local frame.
            if local_origin and self.merged_map_origin:
                # Calculate discrepancy between local origin and merged map origin
                corr_x = local_origin.position.x - self.merged_map_origin.position.x
                corr_y = local_origin.position.y - self.merged_map_origin.position.y
                
                self.get_logger().info(f"Applying origin correction (local - merged): x+={corr_x}, y+={corr_y}")
                new_x += corr_x
                new_y += corr_y
            elif local_origin:
                self.get_logger().info(f"Applying origin correction (local only): x+={local_origin.position.x}, y+={local_origin.position.y}")
                new_x += local_origin.position.x
                new_y += local_origin.position.y
            
            self.get_logger().info(f'Calculated {target_frame}: x={new_x:.2f}, y={new_y:.2f}, yaw={new_theta:.2f}')
            
            # 4. Publish
            new_pose = PoseStamped()
            new_pose.header.stamp = pose.header.stamp
            new_pose.header.frame_id = target_frame
            new_pose.pose.position.x = new_x
            new_pose.pose.position.y = new_y
            new_pose.pose.position.z = pose.pose.position.z # Assuming 2D, z is unchanged or 0
            
            # Convert new yaw back to quaternion
            new_pose.pose.orientation.w = math.cos(new_theta / 2.0)
            new_pose.pose.orientation.z = math.sin(new_theta / 2.0)
            new_pose.pose.orientation.x = 0.0
            new_pose.pose.orientation.y = 0.0
            
            publisher.publish(new_pose)
                
        except (LookupException, ConnectivityException, ExtrapolationException) as e:
            self.get_logger().error(f'Transform error: {e}')

def main(args=None):
    rclpy.init(args=args)
    node = MultiRobotGoalConverter()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()