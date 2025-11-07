#!/bin/bash
# Script de test pour vérifier l'intégration de m-explore-ros2

echo "=========================================="
echo "Test d'intégration m-explore-ros2"
echo "=========================================="
echo ""

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Vérifier si le workspace est sourcé
if [ -z "$ROS_DISTRO" ]; then
    echo -e "${RED}❌ ROS2 n'est pas sourcé${NC}"
    echo "Exécutez: source /opt/ros/<distro>/setup.bash"
    exit 1
else
    echo -e "${GREEN}✓ ROS2 distro: $ROS_DISTRO${NC}"
fi

# Vérifier si le workspace local est sourcé
if ! ros2 pkg list | grep -q "limo_main"; then
    echo -e "${YELLOW}⚠️  Le workspace local n'est pas sourcé${NC}"
    echo "Exécutez: source install/setup.bash"
    exit 1
else
    echo -e "${GREEN}✓ Package limo_main trouvé${NC}"
fi

# Vérifier si explore_lite est disponible
if ros2 pkg list | grep -q "explore_lite"; then
    echo -e "${GREEN}✓ Package explore_lite trouvé${NC}"
else
    echo -e "${RED}❌ Package explore_lite non trouvé${NC}"
    echo "Compilez le workspace avec: colcon build --packages-select explore_lite"
    exit 1
fi

# Vérifier les fichiers de configuration
echo ""
echo "Vérification des fichiers de configuration..."

CONFIG_DIR="$(ros2 pkg prefix limo_main)/share/limo_main/config"
LAUNCH_DIR="$(ros2 pkg prefix limo_main)/share/limo_main/launch"

if [ -f "$CONFIG_DIR/explore_params.yaml" ]; then
    echo -e "${GREEN}✓ explore_params.yaml trouvé${NC}"
else
    echo -e "${RED}❌ explore_params.yaml manquant${NC}"
fi

if [ -f "$LAUNCH_DIR/exploration.launch.py" ]; then
    echo -e "${GREEN}✓ exploration.launch.py trouvé${NC}"
else
    echo -e "${RED}❌ exploration.launch.py manquant${NC}"
fi

if [ -f "$LAUNCH_DIR/limo_start.launch.py" ]; then
    echo -e "${GREEN}✓ limo_start.launch.py trouvé${NC}"
else
    echo -e "${RED}❌ limo_start.launch.py manquant${NC}"
fi

# Tester le lancement (dry-run)
echo ""
echo "Test de syntaxe des launch files..."

# Note: Il n'y a pas de dry-run direct, mais on peut au moins vérifier qu'ils sont lisibles
if python3 "$LAUNCH_DIR/exploration.launch.py" --help 2>/dev/null; then
    echo -e "${GREEN}✓ exploration.launch.py syntax OK${NC}"
else
    echo -e "${YELLOW}⚠️  Impossible de tester exploration.launch.py${NC}"
fi

echo ""
echo "=========================================="
echo "Commandes pour tester l'exploration:"
echo "=========================================="
echo ""
echo "# Robot unique en simulation:"
echo "ros2 launch limo_main limo_start.launch.py namespace:=limo1 use_sim:=true enable_exploration:=true"
echo ""
echo "# Deux robots en simulation:"
echo "ros2 launch limo_main limo_start.launch.py namespace:=limo1 use_sim:=true enable_exploration:=true &"
echo "ros2 launch limo_main limo_start.launch.py namespace:=limo2 use_sim:=true enable_exploration:=true"
echo ""
echo "# Visualiser les frontières dans RViz2:"
echo "rviz2"
echo "# Puis ajoutez le topic: /limo1/explore/frontiers (type: MarkerArray)"
echo ""
echo "# Contrôler l'exploration:"
echo "ros2 topic pub /limo1/explore/resume std_msgs/msg/Bool \"data: false\"  # Pause"
echo "ros2 topic pub /limo1/explore/resume std_msgs/msg/Bool \"data: true\"   # Resume"
echo ""
echo "=========================================="
