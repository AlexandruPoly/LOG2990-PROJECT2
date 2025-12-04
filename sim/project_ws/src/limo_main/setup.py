from setuptools import find_packages, setup
from glob import glob
import os

package_name = 'limo_main'

setup(
    name=package_name,
    version='0.0.0',
    packages=find_packages(exclude=['test']),
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),

        (os.path.join('share', package_name, 'launch'), glob('launch/*.launch.py')),
        (os.path.join('share', package_name, 'config'), glob('config/*.yaml')),
        (os.path.join('share', package_name, 'config'), glob('config/*.lua')),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='root',
    maintainer_email='root@ulaval.ca',
    description='Main package for LIMO robot control and mission management',
    license='MIT',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'identify_node = limo_main.identify_node:main',
            'mission_node = limo_main.mission_utils.mission_node:main',
            'dispatch_node = limo_main.dispatch_node:main',
            'sensor_logger = limo_main.sensor_logger_node:main',
            'battery_sim = limo_main.battery_sim_node:main',
            'trajectory_follower_node = limo_main.trajectory_follower_node:main',
            'map_converter = limo_main.map_converter:main',
            'keepout_zone_node = limo_main.keepout_zone_node:main',
            'geofence_monitor_node = limo_main.geofence_monitor_node:main',
            'merge_map_node = limo_main.merge_map_multi:main',
            'p2p_node = limo_main.p2p_node:main',
            'world_tf_publisher = limo_main.world_tf_publisher:main',
            'return_home_node = limo_main.return_home_node:main',
        ],
    },
)
