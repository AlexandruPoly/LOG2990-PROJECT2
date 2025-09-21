#!/usr/bin/env python3

from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, DeclareLaunchArgument
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution, LaunchConfiguration
from launch_ros.substitutions import FindPackageShare
from launch_ros.actions import Node


def generate_launch_description() -> LaunchDescription:
    # Argument namespace
    namespace_arg = DeclareLaunchArgument(
        'namespace', default_value='', description='Namespace for this robot instance')
    namespace = LaunchConfiguration('namespace')

    # Include the limo_base bringup, dans le namespace
    limo_base_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            PathJoinSubstitution([
                FindPackageShare('limo_base'),
                'launch',
                'limo_base.launch.py',
            ])
        ),
        launch_arguments={'namespace': namespace}.items()
    )

    main_node = Node(
        package='limo_main',
        executable='main_node',
        name='limo_main',
        output='screen',
        namespace=namespace
    )

    identify_node = Node(
        package='limo_main',
        executable='identify_node',
        name='identify_node',
        output='screen',
        namespace=namespace
    )

    return LaunchDescription([
        namespace_arg,
        limo_base_launch,
        main_node,
        identify_node,
    ])
