#!/usr/bin/env python3
"""
Lance file pour arrêter l'exploration autonome
Usage:
    ros2 launch limo_main stop_exploration.launch.py namespace:=limo1
"""
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, ExecuteProcess
from launch.substitutions import LaunchConfiguration


def generate_launch_description():
    namespace = LaunchConfiguration('namespace')
    
    declare_namespace_arg = DeclareLaunchArgument(
        'namespace',
        default_value='limo1',
        description='Namespace du robot'
    )
    
    # Publier false sur le topic resume pour arrêter l'exploration
    stop_exploration_cmd = ExecuteProcess(
        cmd=[
            'ros2', 'topic', 'pub', '--once',
            [namespace, '/explore/resume'],
            'std_msgs/msg/Bool',
            '{data: false}'
        ],
        output='screen'
    )
    
    return LaunchDescription([
        declare_namespace_arg,
        stop_exploration_cmd,
    ])
