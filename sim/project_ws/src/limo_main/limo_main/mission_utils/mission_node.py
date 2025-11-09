import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist
import subprocess
import os
import signal
from ament_index_python.packages import get_package_share_directory
import time

class MissionNode(Node):
    def __init__(self):
        super().__init__('mission_node')

        self.use_sim_time = self.get_parameter('use_sim_time').get_parameter_value().bool_value

        # écoute start et stop sur les deux topics
        self.sub_start = self.create_subscription(
            String, 'start_mission', self.start_cb, 10
        )
        self.sub_stop = self.create_subscription(
            String, 'stop_mission', self.stop_cb, 10
        )

        self.exploration_process = None
        self.get_logger().info(f'MissionNode initialized in namespace: {self.get_namespace()}')

    def start_cb(self, msg: String):
        data = msg.data.strip().lower()
        if data == 'start':
            if self.exploration_process is not None:
                self.get_logger().info('Mission already active, ignoring start command')
                return

            try:
                pkg_dir = get_package_share_directory('limo_main')
                launch_file = os.path.join(pkg_dir, 'launch', 'start_exploration.launch.py')
                    
                namespace = self.get_namespace().strip('/')
                        
                cmd = ['ros2', 'launch', launch_file]
                
                if namespace:
                    cmd.extend(['namespace:=' + namespace])

                if self.use_sim_time:
                    cmd.extend(['use_sim_time:=true'])
                else:
                    cmd.extend(['use_sim_time:=false'])
                
                self.exploration_process = subprocess.Popen(
                            cmd,
                            stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE,
                            preexec_fn=os.setsid
                        )

                self.get_logger().info(f'Executing command: {" ".join(cmd)}')
                self.get_logger().info('Exploration STARTED')

            except Exception as e:
                self.get_logger().error(f'Failed to start exploration: {str(e)}')
                self.exploration_process = None

    def stop_cb(self, msg: String):
        data = msg.data.strip().lower()
        if data == 'stop':
            if self.exploration_process is None:
                self.get_logger().info('Mission not active, ignoring stop command')
                return
            try:
                pkg_dir = get_package_share_directory('limo_main')
                launch_file = os.path.join(pkg_dir, 'launch', 'stop_exploration.launch.py')
                    
                namespace = self.get_namespace().strip('/')
                        
                cmd = ['ros2', 'launch', launch_file]
                
                if namespace:
                    cmd.extend(['namespace:=' + namespace])
                
                subprocess.run(cmd, timeout=5)

                self.get_logger().info(f'Executing command: {" ".join(cmd)}')
                self.get_logger().info('Exploration stopped')

                self.get_logger().info('Terminating exploration processes')
                os.killpg(os.getpgid(self.exploration_process.pid), signal.SIGTERM)

                try:
                    self.exploration_process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    self.get_logger().warn('Forcing kill')
                    os.killpg(os.getpgid(self.exploration_process.pid), signal.SIGKILL)

                self.exploration_process = None
                self.get_logger().info('Exploration STOPPED')

            except Exception as e:
                self.get_logger().error(f'Failed to stop exploration: {str(e)}')
                if self.exploration_process:
                    try:
                        os.killpg(os.getpgid(self.exploration_process.pid), signal.SIGKILL)
                    except:
                        pass
                    self.exploration_process = None
        
def main(args=None):
    rclpy.init(args=args)
    node = MissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()