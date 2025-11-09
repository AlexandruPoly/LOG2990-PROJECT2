alias build='cd ~/INF3995/sim/project_ws && colcon build && source install/setup.bash'
alias start='cd ~/INF3995/sim/project_ws && source install/setup.bash && ros2 launch limo_main limo_sim_dev.launch.py'
alias run='build && start'
