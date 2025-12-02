#!/usr/bin/env python3

import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, TimerAction
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution
from launch_ros.substitutions import FindPackageShare
from launch_ros.actions import Node


def generate_launch_description() -> LaunchDescription:
    pkg_limo_main = get_package_share_directory('limo_main')
    
    gz_diff_drive = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            PathJoinSubstitution([
                FindPackageShare('ros_gz_example_bringup'),
                'launch',
                'diff_drive.launch.py',
            ])
        )
    )

    limo_start_1 = TimerAction(
        period=3.0,
        actions=[
            IncludeLaunchDescription(
                PythonLaunchDescriptionSource(
                    PathJoinSubstitution([
                        FindPackageShare('limo_main'),
                        'launch',
                        'limo_start.launch.py',
                    ])
                ),
                launch_arguments={
                    'namespace': 'limo1',
                    'use_sim': 'true',
                }.items()
            )
        ]
    )

    limo_start_2 = TimerAction(
        period=3.0,
        actions=[
            IncludeLaunchDescription(
                PythonLaunchDescriptionSource(
                    PathJoinSubstitution([
                        FindPackageShare('limo_main'),
                        'launch',
                        'limo_start.launch.py',
                    ])
                ),
                launch_arguments={
                    'namespace': 'limo2',
                    'use_sim': 'true',
                }.items()
            )
        ]
    )

    battery_sim_limo1 = TimerAction(
        period=3.0,
        actions=[
            Node(
                package='limo_main',
                executable='battery_sim',
                name='battery_sim_node',
                namespace='limo1',
                output='screen',
                parameters=[{
                    'namespace': 'limo1'
                }]
            )
        ]
    )

    battery_sim_limo2 = TimerAction(
        period=3.0,
        actions=[
            Node(
                package='limo_main',
                executable='battery_sim',
                name='battery_sim_node',
                namespace='limo2',
                output='screen',
                parameters=[{
                    'namespace': 'limo2'
                }]
            )
        ]
    )

    merge_map_node = TimerAction(
        period=4.0,
        actions=[
            IncludeLaunchDescription(
                PythonLaunchDescriptionSource(
                    os.path.join(pkg_limo_main, 'launch', 'map_merge.launch.py')
                )
            )
        ]
    )

    return LaunchDescription([
        gz_diff_drive,
        limo_start_1,
        limo_start_2,
        battery_sim_limo1,
        battery_sim_limo2,
        merge_map_node,
    ])
