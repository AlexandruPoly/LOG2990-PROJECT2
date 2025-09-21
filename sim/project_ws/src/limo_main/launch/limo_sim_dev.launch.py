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

    # 2) Inclure le launch principal limo_bringup, mais en forçant port_name=/dev/null
    limo_bringup_sim = TimerAction(
        period=10.0,
        actions=[
            IncludeLaunchDescription(
                PythonLaunchDescriptionSource(
                    PathJoinSubstitution([
                        FindPackageShare('limo_main'),
                        'launch',
                        'limo_bringup.launch.py',
                    ])
                ),
                launch_arguments={
                    'port_name': '/dev/null',
                    'namespace': namespace
                }.items()
            )
        ]
    )

    return LaunchDescription([
        namespace_arg,
        gz_diff_drive,
        limo_bringup_sim,
    ])
