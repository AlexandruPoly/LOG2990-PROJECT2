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
    maintainer_email='root@todo.todo',
    description='TODO: Package description',
    license='TODO: License declaration',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'main_node = limo_main.main_node:main',
            'identify_node = limo_main.identify_node:main',
            'mission_node = limo_main.mission_utils.mission_node:main',
            'identification = limo_main.mission_utils.identification:main',
            'dispatch_node = limo_main.dispatch_node:main',
            'obstacle_detector = limo_main.obstacle_detector:main',
            'sensor_logger = limo_main.sensor_logger_node:main',
        ],
    },
)
