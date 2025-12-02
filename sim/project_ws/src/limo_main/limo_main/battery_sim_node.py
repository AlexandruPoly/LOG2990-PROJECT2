#!/usr/bin/env python3
"""Simple battery telemetry simulator for Limo robots."""

import random
from dataclasses import dataclass

import rclpy
from limo_msgs.msg import LimoStatus
from rclpy.node import Node


@dataclass(frozen=True)
class BatterySimConfig:
    namespace: str
    publish_rate: float
    max_voltage: float
    min_voltage: float
    drain_per_second: float
    noise: float


class BatterySimNode(Node):
    def __init__(self) -> None:
        super().__init__('battery_sim_node')

        for name, default in (
            ('namespace', ''),
            ('publish_rate', 2.0),
            ('max_voltage', 24.0),
            ('min_voltage', 19.5),
            ('drain_per_second', 0.0005),
            ('noise', 0.001),
        ):
            self.declare_parameter(name, default)

        self.config = self._build_config()
        self.voltage = self.config.max_voltage
        self.drop_per_tick = self.config.drain_per_second / self.config.publish_rate

        topic = self._topic_name()
        self.publisher = self.create_publisher(LimoStatus, topic, 10)
        self.create_timer(1.0 / self.config.publish_rate, self.publish_status)
        ns_label = self.config.namespace or 'default'
        self.get_logger().info(f"Publishing simulated battery for namespace '{ns_label}' on {topic}")

    def _build_config(self) -> BatterySimConfig:
        namespace = self.get_parameter('namespace').get_parameter_value().string_value.strip('/')
        if not namespace:
            namespace = self.get_namespace().strip('/')

        def _float_param(name: str, minimum: float | None = None) -> float:
            value = float(self.get_parameter(name).value)
            if minimum is not None and value < minimum:
                return minimum
            return value

        publish_rate = _float_param('publish_rate', minimum=0.1)
        return BatterySimConfig(
            namespace=namespace,
            publish_rate=publish_rate,
            max_voltage=_float_param('max_voltage'),
            min_voltage=_float_param('min_voltage'),
            drain_per_second=_float_param('drain_per_second'),
            noise=_float_param('noise'),
        )

    def _topic_name(self) -> str:
        return f'/{self.config.namespace}/limo_status' if self.config.namespace else '/limo_status'

    def publish_status(self) -> None:
        # Reset voltage when it crosses the lower threshold to keep telemetry cycling.
        self.voltage -= self.drop_per_tick
        if self.voltage <= self.config.min_voltage:
            self.voltage = self.config.max_voltage

        msg = LimoStatus()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.vehicle_state = 0
        msg.control_mode = 0
        msg.motion_mode = 0
        msg.error_code = 0
        msg.battery_voltage = self.voltage + random.uniform(-self.config.noise, self.config.noise)
        self.publisher.publish(msg)


def main(args=None) -> None:
    rclpy.init(args=args)
    node = BatterySimNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
