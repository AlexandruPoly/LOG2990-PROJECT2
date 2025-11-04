#!/usr/bin/env python3
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node, LifecycleNode
from launch_ros.substitutions import FindPackageShare
from ament_index_python.packages import get_package_share_directory
import os
import xacro

def generate_launch_description() -> LaunchDescription:
    # Arguments
    namespace_arg = DeclareLaunchArgument(
        'namespace', 
        default_value='limo1', 
        description='Namespace for this robot instance'
    )
    namespace = LaunchConfiguration('namespace')
    
    port_arg = DeclareLaunchArgument(
        'port', 
        default_value='ttyTHS1', 
        description='Port série du robot'
    )
    port = LaunchConfiguration('port')
    
    # TF frame arguments
    odom_frame_arg = DeclareLaunchArgument(
        'odom_frame', 
        default_value='odom',
        description='Odometry frame id'
    )
    odom_frame = LaunchConfiguration('odom_frame')
    
    base_frame_arg = DeclareLaunchArgument(
        'base_frame', 
        default_value='base_link',
        description='Base link frame id'
    )
    base_frame = LaunchConfiguration('base_frame')
    
    odom_topic_arg = DeclareLaunchArgument(
        'odom_topic_name', 
        default_value='odom',
        description='Odometry topic name'
    )
    odom_topic = LaunchConfiguration('odom_topic_name')
    
    pub_odom_tf_arg = DeclareLaunchArgument(
        'pub_odom_tf', 
        default_value='True',
        description='Publish odom to base_link transform'
    )
    pub_odom_tf = LaunchConfiguration('pub_odom_tf')
    
    control_rate_arg = DeclareLaunchArgument(
        'control_rate', 
        default_value='50',
        description='Control loop update rate'
    )
    control_rate = LaunchConfiguration('control_rate')

    
    # YDLidar configuration
    ydlidar_share_dir = get_package_share_directory('ydlidar_ros2_driver')
    ydlidar_params_file = os.path.join(ydlidar_share_dir, 'params', 'ydlidar.yaml')
    
    # YDLidar driver node
    ydlidar_node = LifecycleNode(
        package='ydlidar_ros2_driver',
        executable='ydlidar_ros2_driver_node',
        name='ydlidar_ros2_driver_node',
        output='screen',
        emulate_tty=True,
        namespace=namespace,
        parameters=[ydlidar_params_file],
        remappings=[
            ('/scan', 'scan'),
        ]
    )


    limo_description_share = get_package_share_directory('limo_description')
    xacro_file = os.path.join(limo_description_share, 'urdf', 'limo_four_diff.xacro')
    robot_description_config = xacro.process_file(xacro_file)
    robot_description = robot_description_config.toxml()

    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        output='screen',
        parameters=[{
            'robot_description': robot_description,
            'frame_prefix': [namespace, '/']
        }]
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
            'odom_frame': [namespace, '/', odom_frame],
            'base_frame': [namespace, '/base_footprint'],
            'odom_topic_name': odom_topic,
            'pub_odom_tf': False,  # Le robot_state_publisher gère déjà les TF
            'control_rate': control_rate,
            'use_mcnamu': False
        }],
        remappings=[
            ('/odom', 'odom'),
            ('/cmd_vel', 'cmd_vel'),
            ('/limo_status', 'limo_status'),
            ('/imu', 'imu')
        ]
    )
    
    # Static transform pour remapper imu_link vers le bon namespace
    imu_frame_remap = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='imu_frame_remap',
        arguments=['0', '0', '0', '0', '0', '0', [namespace, '/imu_link'], 'imu_link']
    )

    # Lancer votre code personnel
    limo_start = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            PathJoinSubstitution([
                FindPackageShare('limo_main'),
                'launch',
                'limo_start.launch.py',
            ])
        ),
        launch_arguments={
            'namespace': namespace,
        }.items()
    )
    
    return LaunchDescription([
        namespace_arg,
        robot_state_publisher_node,
        port_arg,
        odom_frame_arg,
        base_frame_arg,
        odom_topic_arg,
        pub_odom_tf_arg,
        control_rate_arg,
        ydlidar_node,
        limo_base_node,
        imu_frame_remap,
        limo_start,
    ])