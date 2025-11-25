import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, QoSDurabilityPolicy, QoSHistoryPolicy, QoSReliabilityPolicy
from tf2_ros import Buffer, TransformListener
from geometry_msgs.msg import PoseStamped
import tf2_geometry_msgs
from functools import partial

class MultiRobotGoalConverter(Node):
    def __init__(self):
        super().__init__('multi_robot_goal_converter')
        
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)

        self.robot_config = {
            'limo1': '/limo1/rviz_goal', 
            'limo2': '/limo2/rviz_goal'
        }
        
        qos_profile = QoSProfile(
            depth=10,
            history=QoSHistoryPolicy.KEEP_LAST,
            reliability=QoSReliabilityPolicy.RELIABLE,
            durability=QoSDurabilityPolicy.VOLATILE 
        )

        self.subs = []
        self.pubs = {}

        for robot_name, input_topic in self.robot_config.items():
            pub = self.create_publisher(PoseStamped, f'/{robot_name}/goal_pose', 10)
            self.pubs[robot_name] = pub
            
            sub = self.create_subscription(
                PoseStamped,
                input_topic,
                partial(self.goal_callback, robot_name=robot_name),
                qos_profile
            )
            self.subs.append(sub)
            
            self.get_logger().info(f"Router Active: RViz '{input_topic}' -> Robot '/{robot_name}/goal_pose'")

    def goal_callback(self, msg, robot_name):
        self.get_logger().info(f"Received goal for {robot_name} in frame '{msg.header.frame_id}'")
        
        target_frame = f'{robot_name}/map'
        
        try:
            if msg.header.frame_id == target_frame:
                self.pubs[robot_name].publish(msg)
                return

            msg.header.stamp.sec = 0
            msg.header.stamp.nanosec = 0
        
            robot_goal = self.tf_buffer.transform(msg, target_frame, timeout=rclpy.duration.Duration(seconds=1.0))
            
            self.pubs[robot_name].publish(robot_goal)
            self.get_logger().info(f" >>> Sent transformed goal to {robot_name}")
            
        except Exception as e:
            self.get_logger().warn(f"Failed to transform for {robot_name}: {e}")

def main(args=None):
    rclpy.init(args=args)
    node = MultiRobotGoalConverter()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()