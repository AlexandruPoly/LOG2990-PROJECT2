cmake_minimum_required(VERSION 3.8)
project(limo_car)

if(CMAKE_COMPILER_IS_GNUCXX OR CMAKE_CXX_COMPILER_ID MATCHES "Clang")
  add_compile_options(-Wall -Wextra -Wpedantic)
endif()

find_package(ament_cmake REQUIRED)

if(BUILD_TESTING)
  find_package(ament_lint_auto REQUIRED)
  set(ament_cmake_copyright_FOUND TRUE)
  set(ament_cmake_cpplint_FOUND TRUE)
  ament_lint_auto_find_test_dependencies()
endif()

# Installer uniquement les répertoires existants (sans 'src')
set(RESOURCE_DIRS launch gazebo meshes rviz urdf worlds)
set(EXISTING_DIRS "")
foreach(dir IN LISTS RESOURCE_DIRS)
  if(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/${dir}")
    list(APPEND EXISTING_DIRS ${dir})
  endif()
endforeach()

if(EXISTING_DIRS)
  install(
    DIRECTORY ${EXISTING_DIRS}
    DESTINATION share/${PROJECT_NAME}
  )
endif()

ament_package()