#!/usr/bin/env python3
import math
import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, QoSReliabilityPolicy, QoSHistoryPolicy, QoSDurabilityPolicy
from sensor_msgs.msg import LaserScan

def sensor_qos():
    return QoSProfile(
        depth=10,
        reliability=QoSReliabilityPolicy.BEST_EFFORT,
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

        # topic hardcodé
        self.scan_topic = f'/{ns}/scan'
        self.get_logger().info(f"[SensorLogger] namespace='{ns}' topic='{self.scan_topic}'")

        # abonnement au LiDAR
        self.latest_scan = None
        self.create_subscription(LaserScan, self.scan_topic, self.on_scan, sensor_qos())

        # timer 1 Hz → log uniquement une fois par seconde
        self.create_timer(1.0, self.log_scan_data)

    def on_scan(self, msg: LaserScan):
        self.latest_scan = msg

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

        self.get_logger().info(
            f"[{self.scan_topic}] frame='{msg.header.frame_id}' "
            f"n={n} finite={n_finite} inf={n_inf} "
            f"min={rmin:.3f} max={rmax:.3f} "
            f"range=[{msg.range_min:.2f},{msg.range_max:.2f}]"
        )

def main(args=None):
    rclpy.init(args=args)
    node = SensorLoggerNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()