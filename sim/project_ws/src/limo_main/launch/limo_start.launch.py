#!/usr/bin/env python3
import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, OpaqueFunction, IncludeLaunchDescription
from launch.substitutions import LaunchConfiguration
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node


def launch_setup(context, *args, **kwargs):
    pkg_limo_main = get_package_share_directory('limo_main')
    namespace = LaunchConfiguration('namespace').perform(context)
    use_sim = LaunchConfiguration('use_sim').perform(context) == 'true'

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

    limo_mission_node = Node(
        package='limo_main',
        executable='mission_node',
        namespace=namespace,
        output='screen',
        name='mission_node',
        parameters=[{
            'use_sim_time': use_sim
        }]
    )
    
    limo_trajectory_follower_node = Node(
        package='limo_main',
        executable='trajectory_follower_node',
        namespace=namespace,
        output='screen',
        name='trajectory_follower_node',
        parameters=[{
            'use_sim_time': use_sim
        }]
    )
    
    p2p_node = Node(
        package='limo_main',
        executable='p2p_node',
        namespace=namespace,
        output='screen',
        name='p2p_node',
        parameters=[{
            'use_sim_time': use_sim
        }]
    )
    
    return_home_node = Node(
        package='limo_main',
        executable='return_home_node',
        namespace=namespace,
        output='screen',
        name='return_home_node',
        parameters=[{
            'use_sim_time': use_sim
        }]
    )
    
    keepout_zone_node = Node(
        package='limo_main',
        executable='keepout_zone_node',
        namespace=namespace,
        output='screen',
        name='keepout_zone_node',
        parameters=[{
            'use_sim_time': use_sim
        }]
    )
    
    geofence_monitor_node = Node(
        package='limo_main',
        executable='geofence_monitor_node',
        namespace=namespace,
        output='screen',
        name='geofence_monitor_node',
        parameters=[{
            'use_sim_time': use_sim
        }]
    )
    
    lua_file = f'{namespace}_2d_sim.lua' if use_sim else f'{namespace}_2d.lua'
    
    cartographer_node = Node(
        package='cartographer_ros',
        executable='cartographer_node',
        name='cartographer_node',
        namespace=namespace,
        output='screen',
        parameters=[{'use_sim_time': use_sim}],
        arguments=[
            '-configuration_directory', os.path.join(pkg_limo_main, 'config'),
            '-configuration_basename', lua_file
        ],
        remappings=[
            ('scan', 'scan'),
            ('imu', 'imu'),
            ('odom', 'odom')
        ]
    )
    
    occupancy_grid_node = Node(
        package='cartographer_ros',
        executable='cartographer_occupancy_grid_node',
        name='occupancy_grid_node',
        namespace=namespace,
        output='screen',
        parameters=[{'use_sim_time': use_sim}]
    )
    
    navigation_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_limo_main, 'launch', 'navigation.launch.py')
        ),
        launch_arguments={
            'namespace': namespace,
            'use_sim_time': 'true' if use_sim else 'false',
            'autostart': 'true',
            'params_file': os.path.join(pkg_limo_main, 'config', 'nav2_multirobot_params.yaml'),
            'use_composition': 'False',
            'use_respawn': 'False',
        }.items()
    )

    sensor_logger_node = Node(
        package='limo_main',
        executable='sensor_logger',
        name='sensor_logger_node',
        output='screen',
        parameters=[{
            'namespace': namespace
        }]
    )

    battery_sim_node = None
    if use_sim:
        battery_sim_node = Node(
            package='limo_main',
            executable='battery_sim',
            name='battery_sim_node',
            namespace=namespace,
            output='screen',
            parameters=[{
                'namespace': namespace
            }]
        )

    # merge_map_node = IncludeLaunchDescription(
    # PythonLaunchDescriptionSource(
    #     os.path.join(pkg_limo_main, 'launch', 'map_merge.launch.py')
    # ))

    return [
        limo_dispatch_node,
        limo_identify_node,
        limo_mission_node,
        limo_trajectory_follower_node,
        p2p_node,
        return_home_node,
        keepout_zone_node,
        geofence_monitor_node,
        cartographer_node,
        occupancy_grid_node,
        navigation_launch,
        sensor_logger_node,
        # *([battery_sim_node] if battery_sim_node else []),
        # *([merge_map_node] if namespace == 'limo1' else []),
    ]


def generate_launch_description() -> LaunchDescription:
    namespace_arg = DeclareLaunchArgument(
        'namespace', 
        default_value='limo1', 
        description='Namespace for this robot instance'
    )
    
    use_sim_arg = DeclareLaunchArgument(
        'use_sim',
        default_value='false',
        description='Use simulation time (true for simulation, false for real robot)'
    )
    
    return LaunchDescription([
        namespace_arg,
        use_sim_arg,
        OpaqueFunction(function=launch_setup)
    ])
