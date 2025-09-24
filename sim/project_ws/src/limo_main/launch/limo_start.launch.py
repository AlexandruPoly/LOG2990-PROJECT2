#!/usr/bin/env python3
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description() -> LaunchDescription:
    # Arguments
    namespace_arg = DeclareLaunchArgument(
        'namespace', 
        default_value='limo1', 
        description='Namespace for this robot instance'
    )
    namespace = LaunchConfiguration('namespace')

    # Vos nœuds personnels
    limo_dispatch_node = Node(
        package='limo_main',
        executable='dispatch_node',
        output='screen',
        name='dispatch_node',
        namespace=namespace,
        parameters=[{
            'namespace': namespace
        }]
    )

    limo_identify_node = Node(
        package='limo_main',
        executable='identify_node',
        namespace=namespace,
        output='screen',
        name='identify_node'
    )

    limo_start_mission_node = Node(
        package='limo_main',
        executable='start_mission',
        namespace=namespace,
        output='screen',
        name='start_mission_node'
    )

    limo_stop_mission_node = Node(
        package='limo_main',
        executable='stop_mission',
        namespace=namespace,
        output='screen',
        name='stop_mission_node'
    )
    
    return LaunchDescription([
        namespace_arg,
        limo_dispatch_node,
        limo_identify_node,
        limo_start_mission_node,
        limo_stop_mission_node
    ])
    