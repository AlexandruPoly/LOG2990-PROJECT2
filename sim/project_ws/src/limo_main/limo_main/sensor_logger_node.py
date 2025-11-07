#!/usr/bin/env python3
import math
import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, QoSReliabilityPolicy, QoSHistoryPolicy, QoSDurabilityPolicy
from sensor_msgs.msg import LaserScan
from nav_msgs.msg import Odometry
from geometry_msgs.msg import Twist
from std_msgs.msg import String

def lidar_qos():
    # LiDAR en BEST_EFFORT comme souvent en sim
    return QoSProfile(
        depth=10,
        reliability=QoSReliabilityPolicy.BEST_EFFORT,
        history=QoSHistoryPolicy.KEEP_LAST,
        durability=QoSDurabilityPolicy.VOLATILE,
    )

def yaw_from_quat(qx, qy, qz, qw):
    # z-yaw d’un quaternion (ROS convention)
    siny_cosp = 2.0 * (qw * qz + qx * qy)
    cosy_cosp = 1.0 - 2.0 * (qy * qy + qz * qz)
    return math.atan2(siny_cosp, cosy_cosp)

class SensorLoggerNode(Node):
    def __init__(self):
        super().__init__('sensor_logger_node')

        self.declare_parameter('namespace', '')
        ns = self.get_parameter('namespace').get_parameter_value().string_value.strip('/')
        if not ns:
            ns = self.get_namespace().strip('/') or 'default'
        self.ns = ns

        self.scan_topic     = f'/{ns}/scan'
        self.odom_topic     = f'/{ns}/odom'
        self.cmd_vel_topic  = f'/{ns}/cmd_vel'
    

        self.get_logger().info(
            f"[SensorLogger] ns='{self.ns}' "
            f"scan='{self.scan_topic}', odom='{self.odom_topic}', "
            f"cmd_vel='{self.cmd_vel_topic}', commands='{self.commands_topic}'"
        )

        self.latest_scan = None
        self.latest_odom = None
        self.latest_cmd_vel = None
        self.latest_command_json = None

        # Subscriptions
        self.create_subscription(LaserScan, self.scan_topic, self.on_scan, lidar_qos())
        self.create_subscription(Odometry,  self.odom_topic, self.on_odom, 10)
        self.create_subscription(Twist,     self.cmd_vel_topic, self.on_cmd_vel, 10)
        self.create_subscription(String,    self.commands_topic, self.on_command, 10)

        # Timer de publication des logs à 1 Hz
        self.create_timer(1.0, self.emit_debug_log)

    # --- Callbacks ---
    def on_scan(self, msg: LaserScan):
        self.latest_scan = msg

    def on_odom(self, msg: Odometry):
        self.latest_odom = msg

    def on_cmd_vel(self, msg: Twist):
        self.latest_cmd_vel = msg

    # --- Logging agrégé 1 Hz ---
    def emit_debug_log(self):
        # 1) Distance (LiDAR)
        if self.latest_scan is not None:
            scan = self.latest_scan
            n = len(scan.ranges)
            finite_vals = [r for r in scan.ranges if math.isfinite(r)]
            n_finite = len(finite_vals)
            n_inf = n - n_finite
            rmin = min(finite_vals) if finite_vals else float('inf')
            rmax = max(finite_vals) if finite_vals else float('-inf')
            self.get_logger().info(
                f"[{self.ns}] LIDAR frame='{scan.header.frame_id}' "
                f"n={n} finite={n_finite} inf={n_inf} "
                f"min={rmin:.3f} max={rmax:.3f} "
                f"range=[{scan.range_min:.2f},{scan.range_max:.2f}]"
            )
        else:
            self.get_logger().warn(f"[{self.ns}] No LiDAR data yet on '{self.scan_topic}'")

        # 2) Position (Odometry)
        if self.latest_odom is not None:
            od = self.latest_odom
            p = od.pose.pose.position
            o = od.pose.pose.orientation
            yaw = yaw_from_quat(o.x, o.y, o.z, o.w)
            vx = od.twist.twist.linear.x
            wz = od.twist.twist.angular.z
            self.get_logger().info(
                f"[{self.ns}] ODOM frame='{od.header.frame_id}' "
                f"pos=({p.x:.3f},{p.y:.3f}) yaw={yaw:.3f} "
                f"vel=(vx={vx:.3f}, wz={wz:.3f})"
            )
        else:
            self.get_logger().warn(f"[{self.ns}] No Odometry yet on '{self.odom_topic}'")

        if self.latest_cmd_vel is not None:
            cv = self.latest_cmd_vel
            self.get_logger().info(
                f"[{self.ns}] CMD_VEL lin=({cv.linear.x:.3f},{cv.linear.y:.3f}) "
                f"ang=({cv.angular.z:.3f}) topic='{self.cmd_vel_topic}'"
            )
        else:
            self.get_logger().warn(f"[{self.ns}] No cmd_vel yet on '{self.cmd_vel_topic}'")


def main(args=None):
    rclpy.init(args=args)
    node = SensorLoggerNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()