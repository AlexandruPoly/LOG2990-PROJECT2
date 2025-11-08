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
from launch.actions import DeclareLaunchArgument, OpaqueFunction
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def launch_setup(context, *args, **kwargs):
    # Récupérer le répertoire du package
    pkg_limo_main = get_package_share_directory('limo_main')
    
    # Récupérer les valeurs des arguments
    namespace = LaunchConfiguration('namespace').perform(context)
    use_sim_time = LaunchConfiguration('use_sim_time').perform(context) == 'true'
    
    # --- Construction du nom de fichier attendu ---
    base_filename = f"explore_params_{namespace}"
    if use_sim_time:
        base_filename += "_sim"

    config_file = os.path.join(pkg_limo_main, 'config', base_filename + ".yaml")
    print(f"[INFO] Recherche du fichier de configuration: {config_file}")
    
    # Fallback vers le fichier générique si le fichier spécifique n'existe pas
    if not os.path.exists(config_file):
        print(f"[WARN] Fichier {config_file} non trouvé, utilisation de explore_params.yaml")
        config_file = os.path.join(pkg_limo_main, 'config', 'explore_params.yaml')
    
    # Nœud d'exploration m-explore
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
            }
        ],
    )
    
    return [explore_node]


def generate_launch_description():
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
    
    return LaunchDescription([
        declare_namespace_arg,
        declare_use_sim_time_arg,
        OpaqueFunction(function=launch_setup),
    ])
