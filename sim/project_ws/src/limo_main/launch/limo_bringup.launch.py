#!/usr/bin/env python3
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution, Command
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node, LifecycleNode
from launch_ros.substitutions import FindPackageShare
from launch_ros.parameter_descriptions import ParameterValue
from ament_index_python.packages import get_package_share_directory
import os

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
    
    odom_frame_arg = DeclareLaunchArgument(
        'odom_frame', 
        default_value=[namespace, '/odom'],
        description='Odometry frame id'
    )
    odom_frame = LaunchConfiguration('odom_frame')
    
    base_frame_arg = DeclareLaunchArgument(
        'base_frame', 
        default_value=[namespace, '/base_link'],
        description='Base link frame id'
    )
    base_frame = LaunchConfiguration('base_frame')
    
    pub_odom_tf_arg = DeclareLaunchArgument(
        'pub_odom_tf', 
        default_value='true',
        description='Publish odom TF'
    )
    pub_odom_tf = LaunchConfiguration('pub_odom_tf')
    
    # Robot description from URDF
    urdf_file = os.path.join(
        get_package_share_directory('limo_main'),
        'urdf',
        'limo_robot.xacro'
    )
    
    robot_description = ParameterValue(
        Command(['xacro ', urdf_file]),
        value_type=str
    )
    
    # Robot state publisher - publie tous les TF statiques depuis l'URDF
    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        name='robot_state_publisher',
        namespace=namespace,
        output='screen',
        parameters=[{
            'robot_description': robot_description,
            'frame_prefix': [namespace, '/'],
        }],
    )
    
    # Joint state publisher - publie les états des joints (roues)
    joint_state_publisher_node = Node(
        package='joint_state_publisher',
        executable='joint_state_publisher',
        name='joint_state_publisher',
        namespace=namespace,
    )
    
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
    
    # Configuration du limo_base_node
    limo_base_node = Node(
        package='limo_base',
        executable='limo_base',
        output='screen',
        name='limo_base_node',
        namespace=namespace,
        emulate_tty=True,
        parameters=[{
            'port_name': port,                
            'odom_frame': [namespace, '/odom'],
            'base_frame': [namespace, '/base_link'],
            'pub_odom_tf': pub_odom_tf,
            'use_mcnamu': False
        }],
        remappings=[
            ('/odom', 'odom'),
            ('/cmd_vel', 'cmd_vel'),
            ('/limo_status', 'limo_status'),
            ('/imu', 'imu'),
            ('/tf', 'tf'),
            ('/tf_static', 'tf_static'),
        ]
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
        port_arg,
        odom_frame_arg,
        base_frame_arg,
        pub_odom_tf_arg,
        robot_state_publisher_node,
        joint_state_publisher_node,
        ydlidar_node,
        limo_base_node,
        limo_start,
    ])