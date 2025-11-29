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
        
        self.declare_parameter('target_robot', 'all')
        
        self.limo1_frame = 'limo1/map'
        self.limo2_frame = 'limo2/map'
        
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
        # TODO : CHANGER POUR RECEVOIR LES COORDONNÉES AUTREMENT
        self.subscription = self.create_subscription(PoseStamped, '/goal_pose', self.goal_callback, 10)
        
        self.map_sub = self.create_subscription(OccupancyGrid, '/map', self.map_callback, 10)
        self.limo1_map_sub = self.create_subscription(OccupancyGrid, '/limo1/map', self.limo1_map_callback, 10)
        self.limo2_map_sub = self.create_subscription(OccupancyGrid, '/limo2/map', self.limo2_map_callback, 10)
        
        self.merged_map_origin = None
        self.limo1_origin = None
        self.limo2_origin = None

        self.limo1_pub = self.create_publisher(PoseStamped, '/limo1/goal_pose', 10)
        self.limo2_pub = self.create_publisher(PoseStamped, '/limo2/goal_pose', 10)
        
        self.get_logger().info('MultiRobotGoalConverter initialized. Listening on /goal_pose')

    def map_callback(self, msg):
        if self.merged_map_origin is None:
            self.merged_map_origin = msg.info.origin
            # store the frame id published with the merged map (may be 'map')
            self.merged_map_frame = msg.header.frame_id
            self.get_logger().info(f"Merged Map Origin received: x={self.merged_map_origin.position.x}, y={self.merged_map_origin.position.y}")

    def limo1_map_callback(self, msg):
        if self.limo1_origin is None:
            self.limo1_origin = msg.info.origin
            # adapt to whatever frame the limo1 map is published in (could be 'map' after config change)
            self.limo1_frame = msg.header.frame_id
            self.get_logger().info(f"Limo1 Map Origin received: x={self.limo1_origin.position.x}, y={self.limo1_origin.position.y}")

    def limo2_map_callback(self, msg):
        if self.limo2_origin is None:
            self.limo2_origin = msg.info.origin
            # adapt to whatever frame the limo2 map is published in
            self.limo2_frame = msg.header.frame_id
            self.get_logger().info(f"Limo2 Map Origin received: x={self.limo2_origin.position.x}, y={self.limo2_origin.position.y}")

    def goal_callback(self, msg):
        self.get_logger().info(f'Received goal in frame: {msg.header.frame_id}')
        
        target_robot = self.get_parameter('target_robot').get_parameter_value().string_value

        if target_robot == 'limo1':
            self.convert_and_publish(msg, self.limo1_frame, self.limo1_pub, self.limo1_origin)
        else:
            self.convert_and_publish(msg, self.limo2_frame, self.limo2_pub, self.limo2_origin)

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
            
            # Juste là à titre de test, mais on va l'enlever despaaaaacito
            # publisher.publish(new_pose)
                
        except (LookupException, ConnectivityException, ExtrapolationException) as e:
            self.get_logger().error(f'Transform error: {e}')

def main(args=None):
    rclpy.init(args=args)
    node = MultiRobotGoalConverter()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()