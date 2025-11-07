#!/usr/bin/env python3
"""
Launch file pour démarrer l'exploration autonome sur un ou plusieurs robots
Usage:
    # Pour un seul robot
    ros2 launch limo_main start_exploration.launch.py namespace:=limo1
    
    # Pour plusieurs robots (lancer plusieurs fois)
    ros2 launch limo_main start_exploration.launch.py namespace:=limo1 &
    ros2 launch limo_main start_exploration.launch.py namespace:=limo2
"""
import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def generate_launch_description():
    # Récupérer le répertoire du package
    pkg_limo_main = get_package_share_directory('limo_main')
    
    # Arguments de lancement
    namespace = LaunchConfiguration('namespace')
    use_sim_time = LaunchConfiguration('use_sim_time')
    
    # Fichier de paramètres
    config_file = os.path.join(pkg_limo_main, 'config', 'explore_params.yaml')
    
    # Déclarations des arguments
    declare_namespace_arg = DeclareLaunchArgument(
        'namespace',
        default_value='limo1',
        description='Namespace du robot (ex: limo1, limo2)'
    )
    
    declare_use_sim_time_arg = DeclareLaunchArgument(
        'use_sim_time',
        default_value='false',
        description='Utiliser le temps de simulation (true pour Gazebo, false pour robot réel)'
    )
    
    # Nœud d'exploration m-explore
    # IMPORTANT pour Cartographer:
    # - Utilise global_costmap qui reçoit la carte de Cartographer
    # - track_unknown_space doit être true dans global_costmap config
    # - Les remappings de /tf et /tf_static sont commentés car vous utilisez
    #   déjà un système global de TF avec les frame prefixes
    # - Cartographer publie des valeurs probabilistes (0-100) qui sont converties
    #   par Nav2 en FREE_SPACE/NO_INFORMATION/LETHAL pour la détection de frontières
    explore_node = Node(
        package='explore_lite',
        executable='explore',
        name='explore_node',
        namespace=namespace,
        output='screen',
        parameters=[
            config_file,
            {
                'use_sim_time': use_sim_time,
                'namespace': namespace
            }
        ],
        # Pas de remapping de /tf et /tf_static car ils sont déjà globaux
        # avec les frame IDs préfixés par namespace (ex: limo1/base_footprint)
        remappings=[
            # La costmap utilisée DOIT être global_costmap (défini dans explore_params.yaml)
            # car elle contient toute la carte Cartographer avec les zones inconnues
            # La local_costmap ne convient PAS car elle est rolling window sans zones inconnues étendues
        ]
    )
    
    return LaunchDescription([
        declare_namespace_arg,
        declare_use_sim_time_arg,
        explore_node,
    ])
