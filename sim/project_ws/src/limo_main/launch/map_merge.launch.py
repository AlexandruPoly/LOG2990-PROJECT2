import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, TimerAction
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    pkg_limo_main = get_package_share_directory('limo_main')
    
    # Configuration file
    config_file = os.path.join(pkg_limo_main, 'config', 'map_merge_params.yaml')
    
    # Arguments
    use_sim_time_arg = DeclareLaunchArgument(
        'use_sim_time',
        default_value='false',
        description='Use simulation time'
    )

    world_frame_arg = DeclareLaunchArgument(
        'world_frame',
        default_value='world',
        description='Frame that represents the global map reference and merged map output'
    )

    limo1_map_tf = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='limo1_map_to_global',
        output='screen',
        arguments=[
            '--x', '0', '--y', '-1.0', '--z', '0',  # translation (m) - limo1 à y=-1
            '--roll', '0', '--pitch', '0', '--yaw', '0',  # rotation (rad)
            '--frame-id', LaunchConfiguration('world_frame'),  # parent "world"
            '--child-frame-id', 'limo1/map'  # child
        ],
        parameters=[{'use_sim_time': LaunchConfiguration('use_sim_time')}]
    )

    limo2_map_tf = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='limo2_map_to_global',
        output='screen',
        arguments=[
            '--x', '0', '--y', '1.0', '--z', '0',  # translation (m) - limo2 à y=+1
            '--roll', '0', '--pitch', '0', '--yaw', '0',
            '--frame-id', LaunchConfiguration('world_frame'),
            '--child-frame-id', 'limo2/map'
        ],
        parameters=[{'use_sim_time': LaunchConfiguration('use_sim_time')}]
    )
    # Map Merge Node
    map_merge_node = Node(
        package='limo_main',
        executable='merge_map_node',
        name='merge_map_node',
        output='screen',
        # parameters=[
        #     config_file,
        #     {'use_sim_time': LaunchConfiguration('use_sim_time')}
        # ]
    )

    # Static transform for world -> merged map is no longer needed because the merged map uses world_frame directly

    # RViz (Optional, but useful for visualization)
    # We can use the one from m-explore or a custom one
    # rviz_config = os.path.join(get_package_share_directory('multirobot_map_merge'), 'launch', 'map_merge.rviz')
    # rviz_node = Node(
    #     package='rviz2',
    #     executable='rviz2',
    #     name='rviz2',
    #     arguments=['-d', rviz_config],
    #     parameters=[{'use_sim_time': LaunchConfiguration('use_sim_time')}]
    # )

    return LaunchDescription([
        use_sim_time_arg,
        world_frame_arg,
        limo1_map_tf,
        limo2_map_tf,
        # Délai pour laisser les TF se propager avant de lancer map_merge
        TimerAction(
            period=2.0,
            actions=[map_merge_node]
        )
        # rviz_node
    ])
