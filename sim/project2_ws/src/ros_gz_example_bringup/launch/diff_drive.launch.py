# Copyright 2022 Open Source Robotics Foundation, Inc.
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

import os

from ament_index_python.packages import get_package_share_directory

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.actions import IncludeLaunchDescription, ExecuteProcess
from launch.conditions import IfCondition
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution

from launch_ros.actions import Node


def generate_launch_description():
    # Configure ROS nodes for launch

    # Setup project paths
    pkg_project_bringup = get_package_share_directory('ros_gz_example_bringup')
    pkg_project_gazebo = get_package_share_directory('ros_gz_example_gazebo')
    pkg_project_description = get_package_share_directory('ros_gz_example_description')
    pkg_ros_gz_sim = get_package_share_directory('ros_gz_sim')

    # Load the SDF files for both robots
    sdf_file_limo1 = os.path.join(pkg_project_description, 'models', 'limo1_diff_drive', 'model.sdf')
    with open(sdf_file_limo1, 'r') as infp:
        robot_desc_limo1 = infp.read()

    sdf_file_limo2 = os.path.join(pkg_project_description, 'models', 'limo2_diff_drive', 'model.sdf')
    with open(sdf_file_limo2, 'r') as infp:
        robot_desc_limo2 = infp.read()

    # Setup to launch the simulator and Gazebo world
    gz_sim = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_ros_gz_sim, 'launch', 'gz_sim.launch.py')),
        launch_arguments={'gz_args': PathJoinSubstitution([
            pkg_project_gazebo,
            'worlds',
            'diff_drive.sdf'
        ])}.items(),
    )

    # Spawn LIMO1 at position (0, 0, 0) directly from SDF file
    spawn_limo1 = Node(
        package='ros_gz_sim',
        executable='create',
        arguments=[
            '-name', 'limo1',
            '-file', sdf_file_limo1,
            '-x', '0.0',
            '-y', '0.0',
            '-z', '0.1',
        ],
        output='screen',
    )

    # Spawn LIMO2 at position (2, 0, 0) - 2 mètres à droite du premier
    spawn_limo2 = Node(
        package='ros_gz_sim',
        executable='create',
        arguments=[
            '-name', 'limo2',
            '-file', sdf_file_limo2,
            '-x', '2.0',
            '-y', '0.0',
            '-z', '0.1',
        ],
        output='screen',
    )

    # Robot state publisher for LIMO1 - without namespace to avoid TF issues
    robot_state_publisher_limo1 = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        name='robot_state_publisher_limo1',
        output='both',
        parameters=[
            {'use_sim_time': True},
            {'robot_description': robot_desc_limo1},
            {'frame_prefix': 'limo1/'},
        ],
        remappings=[
            ('/joint_states', '/limo1/joint_states'),
        ]
    )

    # Robot state publisher for LIMO2 - without namespace to avoid TF issues
    robot_state_publisher_limo2 = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        name='robot_state_publisher_limo2',
        output='both',
        parameters=[
            {'use_sim_time': True},
            {'robot_description': robot_desc_limo2},
            {'frame_prefix': 'limo2/'},
        ],
        remappings=[
            ('/joint_states', '/limo2/joint_states'),
        ]
    )

    # Bridge ROS topics and Gazebo messages for both robots
    bridge = Node(
        package='ros_gz_bridge',
        executable='parameter_bridge',
        parameters=[{
            'config_file': os.path.join(pkg_project_bringup, 'config', 'ros_gz_two_limos_bridge.yaml'),
            'qos_overrides./tf_static.publisher.durability': 'transient_local',
        }],
        output='screen'
    )

    # TF relay for LIMO1 - republish /limo1/tf to /tf
    tf_relay_limo1 = Node(
        package='topic_tools',
        executable='relay',
        name='tf_relay_limo1',
        arguments=['/limo1/tf', '/tf'],
        output='screen'
    )

    # TF relay for LIMO2 - republish /limo2/tf to /tf
    tf_relay_limo2 = Node(
        package='topic_tools',
        executable='relay',
        name='tf_relay_limo2',
        arguments=['/limo2/tf', '/tf'],
        output='screen'
    )

    # TF static relay for LIMO1 - republish /limo1/tf_static to /tf_static
    tf_static_relay_limo1 = Node(
        package='topic_tools',
        executable='relay',
        name='tf_static_relay_limo1',
        arguments=['/limo1/tf_static', '/tf_static'],
        output='screen'
    )

    # TF static relay for LIMO2 - republish /limo2/tf_static to /tf_static
    tf_static_relay_limo2 = Node(
        package='topic_tools',
        executable='relay',
        name='tf_static_relay_limo2',
        arguments=['/limo2/tf_static', '/tf_static'],
        output='screen'
    )

    # Visualize in RViz
    # rviz = Node(
    #    package='rviz2',
    #    executable='rviz2',
    #    arguments=['-d', os.path.join(pkg_project_bringup, 'config', 'limo_diff_drive.rviz')],
    #    condition=IfCondition(LaunchConfiguration('rviz'))
    # )

    return LaunchDescription([
        gz_sim,
        # DeclareLaunchArgument('rviz', default_value='true', description='Open RViz.'),
        spawn_limo1,
        spawn_limo2,
        bridge,
        robot_state_publisher_limo1,
        robot_state_publisher_limo2,
        tf_relay_limo1,
        tf_relay_limo2,
        tf_static_relay_limo1,
        tf_static_relay_limo2,
        # rviz
    ])
