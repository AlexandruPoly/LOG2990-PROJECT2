import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    pkg_limo_main = get_package_share_directory('limo_main')
    
    # Configuration file
    config_file = os.path.join(pkg_limo_main, 'config', 'map_merge_params.yaml')
    
    # Arguments
    use_sim_time_arg = DeclareLaunchArgument(
        'use_sim_time',
        default_value='true',
        description='Use simulation time'
    )

    # Map Merge Node
    map_merge_node = Node(
        package='multirobot_map_merge',
        executable='map_merge',
        name='map_merge',
        output='screen',
        parameters=[
            config_file,
            {'use_sim_time': LaunchConfiguration('use_sim_time')}
        ]
    )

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
        map_merge_node
        # rviz_node
    ])
