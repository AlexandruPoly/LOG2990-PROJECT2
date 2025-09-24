#!/usr/bin/env python3

from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, TimerAction, DeclareLaunchArgument
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution, LaunchConfiguration
from launch_ros.substitutions import FindPackageShare


def generate_launch_description() -> LaunchDescription:
    # Argument namespace
    namespace_arg = DeclareLaunchArgument(
        'namespace', default_value='limo1', description='Namespace for this robot instance')
    namespace = LaunchConfiguration('namespace')
    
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

    # 2) Lancer votre code personnel pour limo1
    limo_start_1 = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            PathJoinSubstitution([
                FindPackageShare('limo_main'),
                'launch',
                'limo_start.launch.py',
            ])
        ),
        launch_arguments={
            'namespace': 'limo1',
        }.items()
    )

    # 3) Lancer votre code personnel pour limo2
    limo_start_2 = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            PathJoinSubstitution([
                FindPackageShare('limo_main'),
                'launch',
                'limo_start.launch.py',
            ])
        ),
        launch_arguments={
            'namespace': 'limo2',
        }.items()
    )

    return LaunchDescription([
        namespace_arg,
        gz_diff_drive,
        limo_start_1,
        limo_start_2,
    ])
