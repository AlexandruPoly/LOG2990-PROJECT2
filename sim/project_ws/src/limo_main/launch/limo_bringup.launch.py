#!/usr/bin/env python3
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription, OpaqueFunction, GroupAction
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node, LifecycleNode, PushRosNamespace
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
    port = LaunchConfiguration('port').perform(context)
    odom_frame = LaunchConfiguration('odom_frame').perform(context)
    pub_odom_tf_val = LaunchConfiguration('pub_odom_tf').perform(context)
    control_rate = LaunchConfiguration('control_rate').perform(context)

    share_dir = get_package_share_directory('ydlidar_ros2_driver')
    parameter_file = LaunchConfiguration('params_file')

    params_declare = DeclareLaunchArgument('params_file',
                                           default_value=os.path.join(
                                               share_dir, 'params', 'ydlidar.yaml'),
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

    limo_description_share = get_package_share_directory('limo_description')
    xacro_file = os.path.join(limo_description_share, 'urdf', 'limo_multirobot.xacro')
    robot_description_config = xacro.process_file(xacro_file)
    robot_description = robot_description_config.toxml()
    

    robot_description = robot_description.replace('name="base_footprint"', f'name="base_footprint"')
    robot_description = robot_description.replace('link="base_footprint"', f'link="base_footprint"')

    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        output='screen',
        parameters=[{
            'robot_description': robot_description,
            'frame_prefix': f'{namespace}/'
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
            'odom_frame': f'{namespace}/{odom_frame}',
            'base_frame': f'{namespace}/base_footprint',
            'odom_topic_name': 'odom',
            'pub_odom_tf': True,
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
    
    imu_frame_publisher = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='imu_frame_publisher',
        arguments=['0', '0', '0', '0', '0', '0', f'{namespace}/imu_sensor_link', f'{namespace}/imu_link']
    )
    
    # TF pour le laser - connecte laser_sensor_link (URDF) à laser_frame (attendu par ydlidar)
    laser_frame_publisher = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='laser_frame_publisher',
        namespace=namespace,
        arguments=['0', '0', '0', '0', '0', '0', '1', f'{namespace}/laser_sensor_link', f'{namespace}/laser_frame']
    )

    # Lancer votre code personnel
    limo_start = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(get_package_share_directory('limo_main'), 'launch', 'limo_start.launch.py')
        ),
        launch_arguments={
            'namespace': namespace,
        }.items()
    )
    
    return [
        robot_state_publisher_node,
        limo_base_node,
        imu_frame_publisher,
        laser_frame_publisher,
        limo_start,
        params_declare,
        driver_node,
    ]
