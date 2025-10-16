import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, GroupAction, TimerAction, ExecuteProcess
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node, PushRosNamespace

def generate_launch_description():
    pkg_bringup = get_package_share_directory('ros_gz_example_bringup')
    pkg_gazebo  = get_package_share_directory('ros_gz_example_gazebo')
    pkg_ros_gz  = get_package_share_directory('ros_gz_sim')

    # --- Gazebo world launch ---
    gz_sim = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(os.path.join(pkg_ros_gz, 'launch', 'gz_sim.launch.py')),
        launch_arguments={
            'gz_args': PathJoinSubstitution([pkg_gazebo, 'worlds', 'diff_drive.sdf'])
        }.items(),
    )

    # --- Spawn random scene ---
    spawner = TimerAction(
        period=1.0,
        actions=[
            ExecuteProcess(
                cmd=[
                    'python3',
                    os.path.join(pkg_gazebo, 'worlds', 'spawn_random_scene.py')
                ],
                output='screen'
            )
        ]
    )

    # --- Gazebo <-> ROS bridges ---
    bridge_limo1 = Node(
        package='ros_gz_bridge',
        executable='parameter_bridge',
        name='bridge_limo1',
        output='screen',
        parameters=[{
            'config_file': os.path.join(pkg_bringup, 'config', 'ros_gz_example_bridge_limo1.yaml'),
            'qos_overrides./tf_static.publisher.durability': 'transient_local',
        }],
    )

    bridge_limo2 = Node(
        package='ros_gz_bridge',
        executable='parameter_bridge',
        name='bridge_limo2',
        output='screen',
        parameters=[{
            'config_file': os.path.join(pkg_bringup, 'config', 'ros_gz_example_bridge_limo2.yaml'),
            'qos_overrides./tf_static.publisher.durability': 'transient_local',
        }],
    )

    # --- Cartographer for limo1 ---
    carto_limo1 = TimerAction(
        period=2.0,   # let TF bridge initialize first
        actions=[
            GroupAction([
                PushRosNamespace('limo1'),
                Node(
                    package='cartographer_ros',
                    executable='cartographer_node',
                    name='cartographer_node',
                    output='screen',
                    parameters=[{'use_sim_time': True}],
                    arguments=[
                        '-configuration_directory', os.path.join(pkg_bringup, 'config'),
                        '-configuration_basename', 'limo1_2d.lua'
                    ],
                    remappings=[
                        ('scan', '/limo1/scan'),
                        ('imu',  '/limo1/imu'),
                        ('map',  '/map'),      # publish global map
                    ]
                ),
                Node(
                    package='cartographer_ros',
                    executable='cartographer_occupancy_grid_node',
                    name='occupancy_grid_node',
                    output='screen',
                    parameters=[{'use_sim_time': True}],
                    remappings=[('map', '/map')]
                )
            ])
        ]
    )

    # --- Launch everything ---
    return LaunchDescription([
        gz_sim,
        spawner,
        bridge_limo1,
        bridge_limo2,
        carto_limo1
    ])