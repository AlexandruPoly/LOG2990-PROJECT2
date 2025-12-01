import rclpy
from rclpy.node import Node
from rclpy.duration import Duration
from tf2_ros import Buffer, TransformListener, LookupException, ConnectivityException, ExtrapolationException
from geometry_msgs.msg import PoseStamped
from std_msgs.msg import String
import tf2_geometry_msgs
import math
import json
from nav_msgs.msg import OccupancyGrid

class MultiRobotGoalConverter(Node):
    def __init__(self):
        super().__init__('multi_robot_goal_converter')
        
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
        self.subscription = self.create_subscription(String, 'convert_map', self.convert_map_callback, 10)
        
        self.map_sub = self.create_subscription(OccupancyGrid, '/map', self.map_callback, 10)
        self.local_map_sub = self.create_subscription(OccupancyGrid, 'map', self.local_map_callback, 10)
        
        self.merged_map_origin = None
        self.local_map_origin = None
        self.local_map_frame = None
        
        self.goal_pub = self.create_publisher(PoseStamped, 'goal_pose', 10)
        
        self.get_logger().info(f'MultiRobotGoalConverter initialized in namespace: {self.get_namespace()}')

    def map_callback(self, msg):
        if self.merged_map_origin is None:
            self.merged_map_origin = msg.info.origin
            # store the frame id published with the merged map (may be 'map')
            self.merged_map_frame = msg.header.frame_id
            self.get_logger().info(f"Merged Map Origin received: x={self.merged_map_origin.position.x}, y={self.merged_map_origin.position.y}")

    def local_map_callback(self, msg):
        if self.local_map_origin is None:
            self.local_map_origin = msg.info.origin
            self.local_map_frame = msg.header.frame_id
            self.get_logger().info(f"Local Map Origin received: x={self.local_map_origin.position.x}, y={self.local_map_origin.position.y}, frame={self.local_map_frame}")

    def convert_map_callback(self, msg):
        try:
            data = json.loads(msg.data)
            x = data.get('x', 0.0)
            y = data.get('y', 0.0)
            angle = data.get('angle', 0.0)
            
            self.get_logger().info(f'Received convert_map request: x={x}, y={y}, angle={angle}')
            
            if self.local_map_frame is None:
                self.get_logger().warn('Local map frame not yet received, cannot convert.')
                return

            # Create PoseStamped in 'map' frame (assuming global coords are in 'map')
            pose = PoseStamped()
            pose.header.stamp = self.get_clock().now().to_msg()
            pose.header.frame_id = 'map' # Global map frame
            pose.pose.position.x = x
            pose.pose.position.y = y
            
            # Convert angle to quaternion
            pose.pose.orientation.w = math.cos(angle / 2.0)
            pose.pose.orientation.z = math.sin(angle / 2.0)
            
            self.convert_and_publish(pose, self.local_map_frame, self.goal_pub, self.local_map_origin)
            
        except json.JSONDecodeError:
            self.get_logger().error('Failed to decode JSON from convert_map')

    def convert_and_publish(self, pose, target_frame, publisher, local_origin=None):
        try:
            t_forward = self.tf_buffer.lookup_transform(pose.header.frame_id, target_frame, rclpy.time.Time())
            
            tx = t_forward.transform.translation.x
            ty = t_forward.transform.translation.y
            
            q = t_forward.transform.rotation
            theta = math.atan2(2.0 * (q.w * q.z + q.x * q.y), 1.0 - 2.0 * (q.y * q.y + q.z * q.z))
            
            self.get_logger().info(f'Forward Transform ({target_frame} -> {pose.header.frame_id}): tx={tx:.2f}, ty={ty:.2f}, theta={theta:.2f}')
            
            px = pose.pose.position.x
            py = pose.pose.position.y
            
            if self.merged_map_origin:
                self.get_logger().info(f"Subtracting Merged Origin ({self.merged_map_origin.position.x:.2f}, {self.merged_map_origin.position.y:.2f})")
                px -= self.merged_map_origin.position.x
                py -= self.merged_map_origin.position.y
            
            dx = px - tx
            dy = py - ty
            
            new_x = math.cos(theta) * dx + math.sin(theta) * dy
            new_y = -math.sin(theta) * dx + math.cos(theta) * dy
            
            pq = pose.pose.orientation
            ptheta = math.atan2(2.0 * (pq.w * pq.z + pq.x * pq.y), 1.0 - 2.0 * (pq.y * pq.y + pq.z * pq.z))
            new_theta = ptheta - theta

            if local_origin:
                self.get_logger().info(f"Adding Local Origin ({local_origin.position.x:.2f}, {local_origin.position.y:.2f})")
                new_x += local_origin.position.x
                new_y += local_origin.position.y
            
            self.get_logger().info(f'Calculated {target_frame}: x={new_x:.2f}, y={new_y:.2f}, yaw={new_theta:.2f}')
            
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