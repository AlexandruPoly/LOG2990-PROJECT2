import rclpy
from rclpy.node import Node
from typing import Dict, Type

class RosManager:
    def __init__(self):
        rclpy.init()
        self.nodes: Dict[str, Node] = {}

    def create_node(self, node_cls: Type[Node], name: str = None, *args, **kwargs) -> Node:
        """Create a node of the given class and store it in the manager."""
        if name is None:
            node = node_cls(*args, **kwargs)
        else:
            node = node_cls(*args, **kwargs)  # name is usually passed inside node constructor if needed
        self.nodes[node.get_name()] = node
        return node

    def get_node(self, name: str) -> Node:
        return self.nodes[name]

    def spin_once(self, timeout_sec=0.1):
        for node in self.nodes.values():
            rclpy.spin_once(node, timeout_sec=timeout_sec)

    def shutdown(self):
        for node in self.nodes.values():
            node.destroy_node()
        rclpy.shutdown()
