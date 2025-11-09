#!/usr/bin/env python3

from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, TimerAction
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution
from launch_ros.substitutions import FindPackageShare


def generate_launch_description() -> LaunchDescription:
    # Arguments
    
    # 1) Lancer la simulation Gazebo diff_drive
    gz_diff_drive = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            PathJoinSubstitution([
                FindPackageShare('ros_gz_example_bringup'),
                'launch',
                'diff_drive.launch.py',
            ])
        )
    )

    # 2) Lancer votre code personnel pour limo1 (avec délai)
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

    # 3) Lancer votre code personnel pour limo2 (avec délai)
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

    return LaunchDescription([
        gz_diff_drive,
        limo_start_1,
        limo_start_2,
    ])
