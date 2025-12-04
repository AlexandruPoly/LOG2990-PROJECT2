from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, TimerAction
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def generate_launch_description():

    # Arguments
    use_sim_time_arg = DeclareLaunchArgument(
        'use_sim_time',
        default_value='false',
        description='Use simulation time'
    )

    # World TF Publisher - publishes world -> limo1/map and world -> limo2/map periodically
    # This works better with Zenoh bridge than static_transform_publisher
    world_tf_node = Node(
        package='limo_main',
        executable='world_tf_publisher',
        name='world_tf_publisher',
        output='screen',
        parameters=[{
            'use_sim_time': LaunchConfiguration('use_sim_time'),
            'limo1_y_offset': -1.0,
            'limo2_y_offset': 1.0
        }]
    )

    # Map Merge Node
    map_merge_node = Node(
        package='limo_main',
        executable='merge_map_node',
        name='merge_map_node',
        output='screen',
    )

    return LaunchDescription([
        use_sim_time_arg,
        world_tf_node,
        TimerAction(
            period=2.0,
            actions=[map_merge_node]
        )
    ])
