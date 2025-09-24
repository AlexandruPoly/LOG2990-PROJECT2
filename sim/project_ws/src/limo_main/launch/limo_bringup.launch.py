#!/usr/bin/env python3
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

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
    
    pub_odom_tf_arg = DeclareLaunchArgument(
        'pub_odom_tf', 
        default_value='true',
        description='Publish odom TF'
    )
    pub_odom_tf = LaunchConfiguration('pub_odom_tf')
    
    limo_base_node = Node(
        package='limo_base',
        executable='limo_base',
        output='screen',
        name='limo_base_node',
        namespace=namespace,
        emulate_tty=True,
        parameters=[{
            'port_name': port,                
            'odom_frame': odom_frame,
            'base_frame': base_frame,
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

    limo_dispatch_node = Node(
        package='limo_main',
        executable='dispatch_node',
        output='screen',
        name='dispatch_node',
        namespace=namespace,
        parameters=[{
            'robot_id': namespace
        }],
        remappings=[
            ('/commands', 'commands')
        ]
    )

    limo_identify_node = Node(
        package='limo_main',
        executable='identify_node',
        namespace=namespace,
        output='screen',
        name='identify_node'
    )
    
    return LaunchDescription([
        namespace_arg,
        port_arg,
        odom_frame_arg,
        base_frame_arg,
        pub_odom_tf_arg,
        limo_base_node,
    ])