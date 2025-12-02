#!/usr/bin/env python3
import math
import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, QoSReliabilityPolicy, QoSHistoryPolicy, QoSDurabilityPolicy
from sensor_msgs.msg import LaserScan
from nav_msgs.msg import Odometry
from geometry_msgs.msg import Twist
from limo_msgs.msg import LimoStatus


def lidar_qos():
    return QoSProfile(
        depth=10,
        reliability=QoSReliabilityPolicy.BEST_EFFORT,
        history=QoSHistoryPolicy.KEEP_LAST,
        durability=QoSDurabilityPolicy.VOLATILE,
    )


def reliable_qos():
    return QoSProfile(
        depth=10,
        reliability=QoSReliabilityPolicy.RELIABLE,
        history=QoSHistoryPolicy.KEEP_LAST,
        durability=QoSDurabilityPolicy.VOLATILE,
    )


class SensorLoggerNode(Node):
    def __init__(self):
        super().__init__('sensor_logger_node')

        # param namespace
        self.declare_parameter('namespace', '')
        ns = self.get_parameter('namespace').get_parameter_value().string_value.strip('/')
        if not ns:
            ns = self.get_namespace().strip('/') or 'default'

        # topics
        self.scan_topic = f'/{ns}/scan'
        self.odom_topic = f'/{ns}/odom'
        self.cmd_vel_topic = f'/{ns}/cmd_vel'
        self.status_topics = self._build_status_topics(ns)

        self.get_logger().info(f"[SensorLogger] namespace='{ns}' topic='{self.scan_topic}'")
        self.get_logger().info(f"[SensorLogger] namespace='{ns}' topic='{self.odom_topic}'")
        self.get_logger().info(f"[SensorLogger] namespace='{ns}' topic='{self.cmd_vel_topic}'")
        for topic in self.status_topics:
            self.get_logger().info(f"[SensorLogger] namespace='{ns}' topic='{topic}'")

        # caches
        self.latest_scan = None
        self.latest_odom = None
        self.latest_cmd_vel = None
        self.latest_status = None
        self.active_status_topic = None

        # subs
        self.create_subscription(LaserScan, self.scan_topic, self.on_scan, lidar_qos())
        self.create_subscription(Odometry, self.odom_topic, self.on_odom, reliable_qos())
        self.create_subscription(Twist, self.cmd_vel_topic, self.on_cmd_vel, reliable_qos())
        self.status_subs = [
            self.create_subscription(
                LimoStatus,
                topic,
                lambda msg, topic=topic: self.on_status(msg, topic),
                reliable_qos(),
            )
            for topic in self.status_topics
        ]

        # timer 1 Hz -> un seul callback qui appelle les 3 loggers
        self.create_timer(1.0, self.emit_logs)

    # callbacks
    def on_scan(self, msg: LaserScan):
        self.latest_scan = msg

    def on_odom(self, msg: Odometry):
        self.latest_odom = msg
    
    def on_cmd_vel(self, msg: Twist):
        self.latest_cmd_vel = msg
    
    def on_status(self, msg: LimoStatus, topic: str):
        self.latest_status = msg
        self.active_status_topic = topic

    # agrégation des logs
    def emit_logs(self):
        self.log_scan_data()
        self.log_odom_data()
        self.log_cmd_vel_data()
        self.log_status_data()

    def log_scan_data(self):
        if self.latest_scan is None:
            self.get_logger().warn(f"No scan data yet from '{self.scan_topic}'")
            return

        msg = self.latest_scan
        n = len(msg.ranges)
        finite_vals = [r for r in msg.ranges if math.isfinite(r)]
        n_finite = len(finite_vals)
        n_inf = n - n_finite
        rmin = min(finite_vals) if finite_vals else float('inf')
        rmax = max(finite_vals) if finite_vals else float('-inf')

        # self.get_logger().info(
        #     f"[{self.scan_topic}] frame='{msg.header.frame_id}' "
        #     f"n={n} finite={n_finite} inf={n_inf} "
        #     f"min={rmin:.3f} max={rmax:.3f} "
        #     f"range=[{msg.range_min:.2f},{msg.range_max:.2f}]"
        # )
    
    def log_odom_data(self):
        if self.latest_odom is None:
            self.get_logger().warn(f"No odom data yet from '{self.odom_topic}'")
            return

        msg = self.latest_odom
        pos = msg.pose.pose.position
        ori = msg.pose.pose.orientation
        # self.get_logger().info(
        #     f"[{self.odom_topic}] frame='{msg.header.frame_id}' "
        #     f"pos=({pos.x:.2f},{pos.y:.2f},{pos.z:.2f}) "
        #     f"ori=({ori.x:.2f},{ori.y:.2f},{ori.z:.2f},{ori.w:.2f})"
        # )
    
    def log_cmd_vel_data(self):
        if self.latest_cmd_vel is None:
            # self.get_logger().warn(f"No cmd_vel data yet from '{self.cmd_vel_topic}'")
            return

        msg = self.latest_cmd_vel
        if msg is None:
            # self.get_logger().warn(f"No cmd_vel data yet from '{self.cmd_vel_topic}'")
            return
        lin = msg.linear
        ang = msg.angular
        # self.get_logger().info(
        #     f"[{self.cmd_vel_topic}] "
        #     f"linear=({lin.x:.2f},{lin.y:.2f},{lin.z:.2f}) "
        #     f"angular=({ang.x:.2f},{ang.y:.2f},{ang.z:.2f})"
        # )
    
    def log_status_data(self):
        if self.latest_status is None:
            topics = ', '.join(self.status_topics)
            self.get_logger().warn(f"No status data yet from '{topics}'")
            return

        msg = self.latest_status
        topic = self.active_status_topic or self.status_topics[0]
        # self.get_logger().info(
        #     f"[{topic}] vehicle_state={msg.vehicle_state} "
        #     f"control_mode={msg.control_mode} "
        #     f"battery={msg.battery_voltage:.2f}V "
        #     f"motion_mode={msg.motion_mode} "
        #     f"error_code={msg.error_code}"
        # )

    def _build_status_topics(self, ns: str) -> list[str]:
        candidates = []
        if ns:
            candidates.append(f'/{ns}/limo_status')
        candidates.append('/limo_status')
        seen = []
        for topic in candidates:
            if topic not in seen:
                seen.append(topic)
        return seen


def main(args=None):
    rclpy.init(args=args)
    node = SensorLoggerNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
