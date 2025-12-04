#!/usr/bin/env python3
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription, OpaqueFunction, TimerAction
from launch.substitutions import LaunchConfiguration
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node, LifecycleNode
from ament_index_python.packages import get_package_share_directory
import os


def generate_launch_description() -> LaunchDescription:
    # Arguments
    namespace_arg = DeclareLaunchArgument(
        'namespace',
        default_value='limo1',
        description='Namespace for this robot instance'
    )
    enable_map_merge_arg = DeclareLaunchArgument(
        'enable_map_merge',
        default_value='false',
        description='Enable map merge nodes (world TF publisher and merge_map_node)'
    )
    port_arg = DeclareLaunchArgument(
        'port',
        default_value='ttyTHS1',
        description='Port série du robot'
    )
    odom_frame_arg = DeclareLaunchArgument(
        'odom_frame',
        default_value='odom',
        description='Odometry frame id'
    )
    base_frame_arg = DeclareLaunchArgument(
        'base_frame',
        default_value='base_link',
        description='Base link frame id'
    )
    odom_topic_arg = DeclareLaunchArgument(
        'odom_topic_name',
        default_value='odom',
        description='Odometry topic name'
    )
    pub_odom_tf_arg = DeclareLaunchArgument(
        'pub_odom_tf',
        default_value='True',
        description='Publish odom to base_link transform'
    )
    control_rate_arg = DeclareLaunchArgument(
        'control_rate',
        default_value='50',
        description='Control loop update rate'
    )
    return LaunchDescription([
        namespace_arg,
        enable_map_merge_arg,
        port_arg,
        odom_frame_arg,
        base_frame_arg,
        odom_topic_arg,
        pub_odom_tf_arg,
        control_rate_arg,
        OpaqueFunction(function=launch_setup)
    ])


def launch_setup(context, *args, **kwargs):
    namespace = LaunchConfiguration('namespace').perform(context)
    enable_map_merge = LaunchConfiguration('enable_map_merge').perform(context).lower() == 'true'
    port = LaunchConfiguration('port').perform(context)
    odom_frame = LaunchConfiguration('odom_frame').perform(context)
    control_rate = LaunchConfiguration('control_rate').perform(context)

    share_dir = get_package_share_directory('ydlidar_ros2_driver')
    parameter_file = LaunchConfiguration('params_file')

    params_declare = DeclareLaunchArgument('params_file',
                                           default_value=os.path.join(
                                               share_dir,
                                               'params',
                                               'ydlidar.yaml'),
                                           description='FPath to the ROS2 parameters file to use.')

    driver_node = LifecycleNode(package='ydlidar_ros2_driver',
                                executable='ydlidar_ros2_driver_node',
                                name='ydlidar_ros2_driver_node',
                                output='screen',
                                emulate_tty=True,
                                parameters=[
                                    parameter_file,
                                    {'frame_id': f'{namespace}/laser_frame'}
                                ],
                                namespace=namespace,
                                remappings=[
                                    ('scan', 'scan')
                                ]
                                )

    base_link_publisher = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='base_link_publisher',
        arguments=['--x', '0', '--y', '0', '--z', '0.15', '--qx', '0', '--qy', '0', '--qz', '0', '--qw', '1',
                   '--frame-id', f'{namespace}/base_footprint', '--child-frame-id', f'{namespace}/base_link']
    )
    laser_frame_publisher = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='laser_frame_publisher',
        arguments=['--x', '0.103', '--y', '0', '--z', '0.116', '--qx', '0', '--qy', '0', '--qz', '0', '--qw', '1',
                   '--frame-id', f'{namespace}/base_footprint', '--child-frame-id', f'{namespace}/laser_frame']
    )
    camera_sensor_publisher = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='camera_sensor_publisher',
        arguments=['--x', '0.084', '--y', '0', '--z', '0.45', '--qx', '0', '--qy', '0', '--qz', '0', '--qw', '1',
                   '--frame-id', f'{namespace}/base_footprint', '--child-frame-id', f'{namespace}/camera_sensor_link']
    )
    imu_link_publisher = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='imu_link_publisher',
        arguments=['--x', '0', '--y', '0', '--z', '0.05', '--qx', '0', '--qy', '0', '--qz', '0', '--qw', '1',
                   '--frame-id', f'{namespace}/base_footprint', '--child-frame-id', f'{namespace}/imu_link']
    )
    limo_base_node = Node(
        package='limo_base',
        executable='limo_base',
        output='screen',
        name='limo_base_node',
        namespace=namespace,
        emulate_tty=True,
        parameters=[{
            'port_name': port,                
            'odom_frame': f'{namespace}/{odom_frame}',
            'base_frame': f'{namespace}/base_footprint',
            'odom_topic_name': 'odom',
            'pub_odom_tf': False,
            'control_rate': int(control_rate),
            'use_mcnamu': False
        }],
        remappings=[
            ('/odom', 'odom'),
            ('/cmd_vel', 'cmd_vel'),
            ('/limo_status', 'limo_status'),
            ('/imu', 'imu')
        ]
    )

    limo_start = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(get_package_share_directory('limo_main'), 'launch', 'limo_start.launch.py')
        ),
        launch_arguments={
            'namespace': namespace,
        }.items()
    )

    nodes = [
        base_link_publisher,
        laser_frame_publisher,
        camera_sensor_publisher,
        imu_link_publisher,
        limo_base_node,
        limo_start,
        params_declare,
        driver_node,
    ]

    # Add map merge launch file if enabled (with 20 second delay)
    if enable_map_merge:
        map_merge_launch = IncludeLaunchDescription(
            PythonLaunchDescriptionSource(
                os.path.join(get_package_share_directory('limo_main'), 'launch', 'map_merge.launch.py')
            )
        )

        # Add with 20 second delay
        nodes.append(TimerAction(
            period=20.0,
            actions=[map_merge_launch]
        ))

    return nodes
