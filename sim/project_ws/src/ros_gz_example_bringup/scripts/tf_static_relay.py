#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, DurabilityPolicy
from tf2_msgs.msg import TFMessage


class TFStaticRelay(Node):
    def __init__(self, input_topic, output_topic):
        super().__init__(f'tf_static_relay_{input_topic.replace("/", "_")}')
        
        # QoS profile for input - accept both transient_local and volatile
        input_qos = QoSProfile(depth=100)
        input_qos.durability = DurabilityPolicy.VOLATILE  # Match the bridge publisher
        
        # QoS profile for output - use transient_local for tf_static
        output_qos = QoSProfile(depth=100)
        output_qos.durability = DurabilityPolicy.TRANSIENT_LOCAL
        
        # Subscribe to input topic with volatile QoS (to match bridge)
        self.subscription = self.create_subscription(
            TFMessage,
            input_topic,
            self.tf_callback,
            input_qos
        )
        
        # Publish to output topic with transient_local QoS
        self.publisher = self.create_publisher(
            TFMessage,
            output_topic,
            output_qos
        )
        
        self.get_logger().info(f'Relaying {input_topic} to {output_topic}')
    
    def tf_callback(self, msg):
        # Simply republish the message
        self.publisher.publish(msg)


def main(args=None):
    rclpy.init(args=args)
    
    import sys
    if len(sys.argv) < 3:
        print("Usage: tf_static_relay.py <input_topic> <output_topic>")
        return
    
    input_topic = sys.argv[1]
    output_topic = sys.argv[2]
    
    relay = TFStaticRelay(input_topic, output_topic)
    
    try:
        rclpy.spin(relay)
    except KeyboardInterrupt:
        pass
    finally:
        relay.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
