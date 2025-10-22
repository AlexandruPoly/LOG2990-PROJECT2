#!/usr/bin/env python3
import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, OpaqueFunction, IncludeLaunchDescription
from launch.substitutions import LaunchConfiguration
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node

def launch_setup(context, *args, **kwargs):
    pkg_bringup = get_package_share_directory('ros_gz_example_bringup')
    pkg_limo_main = get_package_share_directory('limo_main')
    namespace = LaunchConfiguration('namespace').perform(context)

    # Nœuds personnels
    limo_dispatch_node = Node(
        package='limo_main',
        executable='dispatch_node',
        output='screen',
        name='dispatch_node',
        namespace=namespace,
        parameters=[{
            'namespace': namespace
        }],
        remappings=[
            ('/tf', 'tf'),
            ('/tf_static', 'tf_static'),
        ]
    )

    limo_identify_node = Node(
        package='limo_main',
        executable='identify_node',
        namespace=namespace,
        output='screen',
        name='identify_node',
        remappings=[
            ('/tf', 'tf'),
            ('/tf_static', 'tf_static'),
        ]
    )

    limo_mission_node = Node(
        package='limo_main',
        executable='mission_node',
        namespace=namespace,
        output='screen',
        name='mission_node',
        remappings=[
            ('/tf', 'tf'),
            ('/tf_static', 'tf_static'),
        ]
    )
    
    # Cartographer pour ce robot - dans son namespace
    lua_file = f'{namespace}_2d.lua'
    
    cartographer_node = Node(
        package='cartographer_ros',
        executable='cartographer_node',
        name='cartographer_node',
        namespace=namespace,
        output='screen',
        parameters=[{'use_sim_time': True}],
        arguments=[
            '-configuration_directory', os.path.join(pkg_bringup, 'config'),
            '-configuration_basename', lua_file
        ],
        remappings=[
            ('scan', 'scan'),
            ('imu',  'imu'),
            ('odom', 'odom'),
            ('/tf', 'tf'),
            ('/tf_static', 'tf_static'),
        ]
    )
    
    # Occupancy grid node pour convertir submaps -> map dans le namespace
    occupancy_grid_node = Node(
        package='cartographer_ros',
        executable='cartographer_occupancy_grid_node',
        name='occupancy_grid_node',
        namespace=namespace,
        output='screen',
        parameters=[{'use_sim_time': True}],
        remappings=[
            ('/tf', 'tf'),
            ('/tf_static', 'tf_static'),
        ]
    )
    
    # Include Navigation2 stack avec le namespace approprié
    navigation_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_limo_main, 'launch', 'navigation.launch.py')
        ),
        launch_arguments={
            'namespace': namespace,
            'use_sim_time': 'true',
            'autostart': 'true',
            'params_file': os.path.join(pkg_limo_main, 'config', 'nav2_multirobot_params.yaml'),
            'use_composition': 'False',
            'use_respawn': 'False',
        }.items()
    )
    
    return [
        limo_dispatch_node,
        limo_identify_node,
        limo_mission_node,
        cartographer_node,
        occupancy_grid_node,
        navigation_launch,
    ]

def generate_launch_description() -> LaunchDescription:
    namespace_arg = DeclareLaunchArgument(
        'namespace', 
        default_value='limo1', 
        description='Namespace for this robot instance'
    )
    
    return LaunchDescription([
        namespace_arg,
        OpaqueFunction(function=launch_setup)
    ])
    