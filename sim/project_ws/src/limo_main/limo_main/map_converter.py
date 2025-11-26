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
            
            # 1. Get the forward transform (Robot -> World)
            t_forward = self.tf_buffer.lookup_transform(pose.header.frame_id, target_frame, rclpy.time.Time())
            
            tx = t_forward.transform.translation.x
            ty = t_forward.transform.translation.y
            
            # Extract Yaw from quaternion
            q = t_forward.transform.rotation
            theta = math.atan2(2.0 * (q.w * q.z + q.x * q.y), 1.0 - 2.0 * (q.y * q.y + q.z * q.z))
            
            self.get_logger().info(f'Forward Transform ({target_frame} -> {pose.header.frame_id}): tx={tx:.2f}, ty={ty:.2f}, theta={theta:.2f}')
            
            # --- Step 1: Prepare Input Point (World Frame) ---
            px = pose.pose.position.x
            py = pose.pose.position.y
            
            # Subtract Merged Map Origin (World Frame)
            # This converts from "World Frame Coordinates" to "Merged Grid Coordinates" (meters)
            if self.merged_map_origin:
                self.get_logger().info(f"Step 1: Subtracting Merged Origin ({self.merged_map_origin.position.x:.2f}, {self.merged_map_origin.position.y:.2f})")
                px -= self.merged_map_origin.position.x
                py -= self.merged_map_origin.position.y
            
            # --- Step 2: Apply Inverse Transform (World Grid -> Robot Grid) ---
            # P_robot = R_inv * (P_world - T)
            
            # Translate
            dx = px - tx
            dy = py - ty
            
            # Rotate (Inverse Rotation is -theta)
            # Standard Rotation: x' = x cos(th) - y sin(th)
            # Inverse Rotation:  x = x' cos(th) + y' sin(th)
            # Here we are rotating the POINT by -theta.
            new_x = math.cos(theta) * dx + math.sin(theta) * dy
            new_y = -math.sin(theta) * dx + math.cos(theta) * dy
            
            # Calculate new orientation
            pq = pose.pose.orientation
            ptheta = math.atan2(2.0 * (pq.w * pq.z + pq.x * pq.y), 1.0 - 2.0 * (pq.y * pq.y + pq.z * pq.z))
            new_theta = ptheta - theta

            # --- Step 3: Add Local Map Origin (Robot Frame) ---
            # This converts from "Robot Grid Coordinates" to "Robot Map Frame Coordinates"
            if local_origin:
                self.get_logger().info(f"Step 3: Adding Local Origin ({local_origin.position.x:.2f}, {local_origin.position.y:.2f})")
                new_x += local_origin.position.x
                new_y += local_origin.position.y
            
            self.get_logger().info(f'Calculated {target_frame}: x={new_x:.2f}, y={new_y:.2f}, yaw={new_theta:.2f}')
            
            # 4. Publish
            new_pose = PoseStamped()
            new_pose.header.stamp = pose.header.stamp
            new_pose.header.frame_id = target_frame
            new_pose.pose.position.x = new_x
            new_pose.pose.position.y = new_y
            new_pose.pose.position.z = pose.pose.position.z
            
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