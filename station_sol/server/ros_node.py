import asyncio
import json
from rclpy.node import Node
from std_msgs.msg import String
from websocket import manager_ws 

class ServerNode(Node):
    def __init__(self):
        super().__init__('server_node')
        # Publisher is created immediately, no extra node/thread needed
        self.publisher = self.create_publisher(String, "/commands", 10)

        # Abonnement aux statuts de tous les robots (topic global)
        self.status_sub = self.create_subscription(
            String, '/fleet/status', self.status_callback, 10
        )

        self.robot_states = {}


    def send_command(self, target: str, command: str):
        """Publish a JSON command to /commands."""
        msg = String()
        msg.data = json.dumps({"target": target, "command": command})
        self.publisher.publish(msg)
        self.get_logger().info(f"Published {command} to {target}")

    def status_callback(self, msg: String):
            try:
                data = json.loads(msg.data)
                rid = data.get('robot_id', 'unknown')
                state = data.get('state', 'unknown')
                self.robot_states[rid] = state

                # Créer un payload simple avec uniquement robot_id et state
                payload = {"robot_id": rid, "state": state}
                # self.get_logger().info(f"[status] {rid} → {state}")
                print(f"[BROADCAST] Sending payload: {payload}", flush=True)


                # Envoyer le payload via WebSocket
                asyncio.get_running_loop().create_task(manager_ws.send_robot(payload))

            except Exception as e:
                self.get_logger().error(f"Failed to parse status: {e}")
