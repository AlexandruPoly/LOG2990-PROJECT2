import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, GroupAction
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node, PushRosNamespace
from launch.actions import TimerAction, ExecuteProcess

def generate_launch_description():
    pkg_bringup = get_package_share_directory('ros_gz_example_bringup')
    pkg_gazebo  = get_package_share_directory('ros_gz_example_gazebo')
    pkg_desc    = get_package_share_directory('ros_gz_example_description')
    pkg_ros_gz  = get_package_share_directory('ros_gz_sim')

    # robot_description (même SDF pour les deux)
    sdf_file = os.path.join(pkg_desc, 'models', 'limo_diff_drive', 'model.sdf')
    with open(sdf_file, 'r') as f:
        robot_desc = f.read()

    gz_sim = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(os.path.join(pkg_ros_gz, 'launch', 'gz_sim.launch.py')),
        launch_arguments={'gz_args': PathJoinSubstitution([pkg_gazebo, 'worlds', 'diff_drive.sdf'])}.items(),
    )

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
    ])

    # RSP par robot (namespaces)
    rsp_limo1 = GroupAction([
        PushRosNamespace('limo1'),
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            output='both',
            parameters=[
                {'use_sim_time': True},
                {'robot_description': robot_desc},
                {'frame_prefix': 'limo1/'}  
            ],
        ),
    ])
    rsp_limo2 = GroupAction([
        PushRosNamespace('limo2'),
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            output='both',
            parameters=[
                {'use_sim_time': True},
                {'robot_description': robot_desc},
                {'frame_prefix': 'limo2/'} 
            ],
        ),
    ])

    bridge_limo1 = Node(
        package='ros_gz_bridge', executable='parameter_bridge', name='bridge_limo1', output='screen',
        parameters=[{
            'config_file': os.path.join(pkg_bringup, 'config', 'ros_gz_example_bridge_limo1.yaml'),
            'qos_overrides./tf_static.publisher.durability': 'transient_local',
        }],
    )
    bridge_limo2 = Node(
        package='ros_gz_bridge', executable='parameter_bridge', name='bridge_limo2', output='screen',
        parameters=[{
            'config_file': os.path.join(pkg_bringup, 'config', 'ros_gz_example_bridge_limo2.yaml'),
            'qos_overrides./tf_static.publisher.durability': 'transient_local',
        }],
    )

    return LaunchDescription([gz_sim, spawner, rsp_limo1, rsp_limo2, bridge_limo1, bridge_limo2])