#!/usr/bin/env python3
"""
Launch file pour l'exploration autonome avec m-explore-ros2
Compatible avec la configuration multi-robot namespacée
"""
import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def generate_launch_description():
    pkg_limo_main = get_package_share_directory('limo_main')
    
    namespace = LaunchConfiguration('namespace')
    use_sim_time = LaunchConfiguration('use_sim_time')

    config_file = os.path.join(pkg_limo_main, 'config', 'explore_params.yaml')
    
    declare_namespace_arg = DeclareLaunchArgument(
        'namespace',
        default_value='limo1',
        description='Namespace du robot (ex: limo1, limo2)'
    )
    
    declare_use_sim_time_arg = DeclareLaunchArgument(
        'use_sim_time',
        default_value='false',
        description='Utiliser le temps de simulation (true pour Gazebo)'
    )
    
    explore_node = Node(
        package='explore_lite',
        executable='explore',
        name='explore_node',
        namespace=namespace,
        output='screen',
        parameters=[
            config_file,
            {
                'use_sim_time': use_sim_time,
                'namespace': namespace
            }
        ],
        remappings=[
        ]
    )
    
    return LaunchDescription([
        declare_namespace_arg,
        declare_use_sim_time_arg,
        explore_node,
    ])
