#!/usr/bin/env python3
import os, time, random, subprocess, sys, math
from ament_index_python.packages import get_package_share_directory

# ----------- CONFIG / CONSTANTS -----------

WORLD_NAME = "demo"

# Arena geometry
ARENA_HALF = 2.5           # inner half-size (±5m) inside the outer box
MARGIN     = 0.35           # stay away from outer walls

# Walls
NUM_WALLS  = 2
WALL_YAWS  = (0.0, 1.5708) # 0: X-aligned, 1.5708: Y-aligned
W_HEIGHT   = 1.2
W_THICK    = 0.2
MIN_LEN    = 0.6
MAX_LEN    = 2.4

# Robots
ROBOT_MIN_SEP          = 0.8  # min distance between the two robots
ROBOT_Z                = 0.35
ROBOT_FIRST_MAX_TRIES  = 200
ROBOT_SECOND_MAX_TRIES = 500

# Placement attempts / clearances
WALL_PLACE_MAX_TRIES   = 80
WALL_CENTER_CLEARANCE  = 0.7   # min dist between wall centers & (robots + other walls)

# Misc
STARTUP_DELAY_SEC      = 1.0   # let gz server come up

# -----------------------------------------

def must_exist(path):
    if not os.path.isfile(path):
        print(f"[spawn][ERROR] Missing file: {path}", file=sys.stderr)
        sys.exit(1)

def run_create_file(file_path, x, y, z, yaw, name=None):
    cmd = ["ros2","run","ros_gz_sim","create",
           "-world", WORLD_NAME,
           "-file", file_path,
           "-x", str(x), "-y", str(y), "-z", str(z),
           "-Y", str(yaw)]
    if name:
        cmd += ["-name", name]
    print(f"[spawn] {os.path.basename(file_path)} @ ({x:.2f},{y:.2f},{z:.2f}) yaw={yaw:.2f} {name or ''}")
    subprocess.run(cmd, check=True)

def run_create_string(sdf_xml, x, y, z, yaw, name=None):
    cmd = ["ros2","run","ros_gz_sim","create",
           "-world", WORLD_NAME,
           "-string", sdf_xml,
           "-x", str(x), "-y", str(y), "-z", str(z),
           "-Y", str(yaw)]
    if name:
        cmd += ["-name", name]
    print(f"[spawn] wall @ ({x:.2f},{y:.2f},{z:.2f}) yaw={yaw:.2f} {name or ''}")
    subprocess.run(cmd, check=True)

def rand_xy():
    # Uniform random (x,y) safely inside the arena bounds
    return (
        random.uniform(-ARENA_HALF + MARGIN, ARENA_HALF - MARGIN),
        random.uniform(-ARENA_HALF + MARGIN, ARENA_HALF - MARGIN),
    )

def far_enough(xy, others, d=WALL_CENTER_CLEARANCE):
    x, y = xy
    return all((x-ox)**2 + (y-oy)**2 >= d*d for ox, oy in others)

def pick_two_robot_positions():
    # Pick two valid robot centers with minimum separation and wall margin.
    # First robot
    for _ in range(ROBOT_FIRST_MAX_TRIES):
        r1 = rand_xy()
        # r1 only needs to respect arena margin (already ensured by rand_xy)
        break
    else:
        raise RuntimeError("Could not sample first robot position")

    # Second robot
    for _ in range(ROBOT_SECOND_MAX_TRIES):
        r2 = rand_xy()
        if far_enough(r2, [r1], d=ROBOT_MIN_SEP):
            return r1, r2

    # Fallback (very unlikely)
    raise RuntimeError("Could not sample two non-overlapping robot positions")

def main():
    time.sleep(STARTUP_DELAY_SEC)

    pkg_gazebo = get_package_share_directory('ros_gz_example_gazebo')
    worlds_dir = os.path.join(pkg_gazebo, "worlds")

    limo1_sdf = os.path.join(worlds_dir, "limo1.sdf")
    limo2_sdf = os.path.join(worlds_dir, "limo2.sdf")
    wall_sdf  = os.path.join(worlds_dir, "wall_box.sdf")

    for p in (limo1_sdf, limo2_sdf, wall_sdf):
        must_exist(p)

    # Random robot position
    (x1, y1), (x2, y2) = pick_two_robot_positions()
    # yaw1 = random.uniform(-math.pi, math.pi)  
    # yaw2 = random.uniform(-math.pi, math.pi)

    fixed_yaw = 0.0

    # Spawn robots with explicit names
    run_create_file(limo1_sdf, x=x1, y=y1, z=ROBOT_Z, yaw=fixed_yaw, name='limo1')
    run_create_file(limo2_sdf, x=x2, y=y2, z=ROBOT_Z, yaw=fixed_yaw, name='limo2')
    # Keep these centers as "occupied" so walls won't overlap robots
    placed_centers = [(x1, y1), (x2, y2)]

    # Load base wall SDF
    with open(wall_sdf, "r") as f:
        base_xml = f.read()

    # Random interior walls
    for i in range(NUM_WALLS):
        for _ in range(WALL_PLACE_MAX_TRIES):
            cx, cy = rand_xy()
            yaw = random.choice(WALL_YAWS)
            length = random.uniform(MIN_LEN, MAX_LEN)
            half = length / 2.0

            # Ensure the *endpoints* of the wall stay inside bounds
            if yaw == 0.0:  # X-aligned; endpoints at (cx±half, cy)
                if not (-ARENA_HALF + MARGIN <= cx - half <= ARENA_HALF - MARGIN and
                        -ARENA_HALF + MARGIN <= cx + half <= ARENA_HALF - MARGIN):
                    continue
            else:           # Y-aligned; endpoints at (cx, cy±half)
                if not (-ARENA_HALF + MARGIN <= cy - half <= ARENA_HALF - MARGIN and
                        -ARENA_HALF + MARGIN <= cy + half <= ARENA_HALF - MARGIN):
                    continue

            # Keep wall centers away from robot centers and other walls
            if not far_enough((cx, cy), placed_centers, d=WALL_CENTER_CLEARANCE):
                continue

            xml = base_xml.replace(
                "<size>1 0.2 1.2</size>",
                f"<size>{length:.2f} {W_THICK:.2f} {W_HEIGHT:.2f}</size>"
            )

            name = f"inner_wall_{i+1}"
            run_create_string(xml, x=cx, y=cy, z=0.0, yaw=yaw, name=name)
            placed_centers.append((cx, cy))
            break
        else:
            print(f"[spawn][WARN] Couldn’t place wall {i+1}; skipped.")

    print("[spawn] Done.")

if __name__ == "__main__":
    main()