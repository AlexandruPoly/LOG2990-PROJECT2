#!/bin/bash
# Script de vérification de la configuration Zenoh

echo "🔍 Vérification de la configuration Zenoh"
echo "=========================================="
echo ""

# Vérifier si Docker est en cours d'exécution
if ! docker ps | grep -q server_labo; then
    echo "❌ Le container server_labo n'est pas en cours d'exécution"
    echo "   Lancez: docker compose --profile labo up -d"
    exit 1
fi

echo "✅ Container server_labo actif"
echo ""

# Vérifier les variables d'environnement dans Docker
echo "📋 Variables d'environnement (Station au sol):"
RMW=$(docker exec server_labo bash -c 'echo $RMW_IMPLEMENTATION')
DOMAIN=$(docker exec server_labo bash -c 'echo $ROS_DOMAIN_ID')

if [ "$RMW" == "rmw_cyclonedds_cpp" ]; then
    echo "   ✅ RMW_IMPLEMENTATION = $RMW"
else
    echo "   ❌ RMW_IMPLEMENTATION = $RMW (devrait être rmw_cyclonedds_cpp)"
fi

if [ "$DOMAIN" == "169" ]; then
    echo "   ✅ ROS_DOMAIN_ID = $DOMAIN"
else
    echo "   ❌ ROS_DOMAIN_ID = $DOMAIN (devrait être 169)"
fi

echo ""

# Vérifier si Zenoh bridge est installé
echo "🔧 Installation Zenoh:"
if docker exec server_labo test -f /usr/local/bin/zenoh-bridge-ros2dds; then
    echo "   ✅ Zenoh bridge installé"
else
    echo "   ❌ Zenoh bridge non installé"
fi

echo ""

# Vérifier si Zenoh bridge est en cours d'exécution
echo "🚀 Processus Zenoh:"
ZENOH_RUNNING=$(docker exec server_labo ps aux | grep -v grep | grep zenoh-bridge-ros2dds | wc -l)

if [ "$ZENOH_RUNNING" -gt 0 ]; then
    echo "   ✅ Zenoh bridge en cours d'exécution"
    docker exec server_labo ps aux | grep -v grep | grep zenoh-bridge-ros2dds | head -1
else
    echo "   ❌ Zenoh bridge n'est pas en cours d'exécution"
fi

echo ""

# Vérifier le port 7447
echo "🌐 Port Zenoh (7447):"
PORT_OPEN=$(docker exec server_labo netstat -tuln 2>/dev/null | grep :7447 | wc -l)

if [ "$PORT_OPEN" -gt 0 ]; then
    echo "   ✅ Port 7447 en écoute"
    docker exec server_labo netstat -tuln | grep :7447
else
    echo "   ⚠️  Port 7447 non trouvé (le bridge pourrait ne pas être démarré)"
fi

echo ""

# Vérifier les logs Zenoh
echo "📄 Logs Zenoh (dernières 5 lignes):"
if docker exec server_labo test -f /tmp/zenoh_bridge_station.log; then
    docker exec server_labo tail -5 /tmp/zenoh_bridge_station.log
else
    echo "   ⚠️  Fichier de log non trouvé: /tmp/zenoh_bridge_station.log"
fi

echo ""

# Vérifier la connectivité aux robots
echo "🤖 Connectivité aux robots:"
if docker exec server_labo ping -c 1 -W 1 lm1335.local > /dev/null 2>&1; then
    echo "   ✅ limo1 (lm1335.local) accessible"
else
    echo "   ❌ limo1 (lm1335.local) non accessible"
fi

if docker exec server_labo ping -c 1 -W 1 lm1167.local > /dev/null 2>&1; then
    echo "   ✅ limo2 (lm1167.local) accessible"
else
    echo "   ❌ limo2 (lm1167.local) non accessible"
fi

echo ""

# Tester les topics ROS2
echo "📡 Topics ROS2 disponibles:"
TOPICS=$(docker exec server_labo bash -c 'source /opt/ros/humble/setup.bash && timeout 3 ros2 topic list 2>/dev/null' | wc -l)

if [ "$TOPICS" -gt 0 ]; then
    echo "   ✅ $TOPICS topics trouvés"
    echo ""
    echo "   Exemples de topics:"
    docker exec server_labo bash -c 'source /opt/ros/humble/setup.bash && timeout 3 ros2 topic list 2>/dev/null' | head -10
else
    echo "   ⚠️  Aucun topic trouvé (timeout ou problème de communication)"
fi

echo ""
echo "=========================================="
echo "Vérification terminée!"
echo ""
echo "💡 Conseils:"
echo "   - Vérifier les logs complets: docker logs server_labo"
echo "   - Vérifier les logs Zenoh: docker exec server_labo cat /tmp/zenoh_bridge_station.log"
echo "   - Redémarrer si nécessaire: docker compose --profile labo restart server_labo"
