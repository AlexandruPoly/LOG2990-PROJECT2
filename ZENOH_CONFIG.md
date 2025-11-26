# Configuration Zenoh - Guide Rapide

## 🎯 Ce qui a été configuré automatiquement

### Dans le Docker (Station au sol)
✅ **Zenoh bridge installé** dans le Dockerfile (x86_64)
✅ **CycloneDDS installé** (`ros-humble-rmw-cyclonedds-cpp`)
✅ **Démarrage automatique** du bridge dans `connect-and-start.sh`
✅ **Variables d'environnement** configurées :
   - `RMW_IMPLEMENTATION=rmw_cyclonedds_cpp`
   - `ROS_DOMAIN_ID=169`

### Sur les robots (automatique via SSH)
✅ **CycloneDDS** installé automatiquement
✅ **Zenoh bridge** téléchargé et installé (ARM64)
✅ **Variables d'environnement** configurées :
   - `RMW_IMPLEMENTATION=rmw_cyclonedds_cpp`
   - `ROS_DOMAIN_ID=170` (limo1) ou `171` (limo2)
✅ **Connexion automatique** au bridge de la station au sol

## 🚀 Utilisation

Il suffit de démarrer le système normalement :

```bash
docker compose --profile labo up --build
```

**C'est tout!** Zenoh se configure automatiquement :
1. Le bridge Zenoh démarre sur la station au sol (port 7447)
2. Le script SSH installe et configure Zenoh sur chaque robot
3. Chaque robot se connecte automatiquement au bridge de la station

## 📊 Architecture

```
Station Sol (Docker)
├── ROS_DOMAIN_ID=169
├── RMW=rmw_cyclonedds_cpp
└── Zenoh Bridge (port 7447)
    ├── tcp://0.0.0.0:7447 (écoute)
    │
    ├─── Robot limo1
    │    ├── ROS_DOMAIN_ID=170
    │    ├── RMW=rmw_cyclonedds_cpp
    │    └── Zenoh Bridge → tcp/<PC_IP>:7447
    │
    └─── Robot limo2
         ├── ROS_DOMAIN_ID=171
         ├── RMW=rmw_cyclonedds_cpp
         └── Zenoh Bridge → tcp/<PC_IP>:7447
```

## 📝 Logs

### Station au sol (Docker):
```bash
docker exec server_labo cat /tmp/zenoh_bridge_station.log
```

### Sur les robots:
```bash
ssh equipe202@lm1335.local
cat /tmp/zenoh_bridge.log
```

## ✅ Vérification

### Vérifier que Zenoh fonctionne sur la station:
```bash
docker exec server_labo ps aux | grep zenoh
# Devrait afficher le processus zenoh-bridge-ros2dds
```

### Vérifier que les variables sont correctes:
```bash
docker exec server_labo bash -c 'echo $RMW_IMPLEMENTATION'
# Devrait afficher: rmw_cyclonedds_cpp

docker exec server_labo bash -c 'echo $ROS_DOMAIN_ID'
# Devrait afficher: 169
```

### Vérifier les topics ROS2:
```bash
docker exec server_labo bash -c 'source /opt/ros/humble/setup.bash && ros2 topic list'
# Devrait afficher les topics de tous les robots
```

## 🐛 Troubleshooting

### Le bridge Zenoh ne démarre pas sur la station
```bash
# Vérifier les logs
docker exec server_labo cat /tmp/zenoh_bridge_station.log

# Redémarrer le container
docker compose --profile labo restart server_labo
```

### Le bridge Zenoh ne démarre pas sur un robot
```bash
# Se connecter au robot
ssh equipe202@lm1335.local

# Vérifier les logs
cat /tmp/zenoh_bridge.log

# Vérifier si le processus tourne
ps aux | grep zenoh

# Redémarrer manuellement
export RMW_IMPLEMENTATION=rmw_cyclonedds_cpp
export ROS_DOMAIN_ID=170
killall zenoh-bridge-ros2dds
zenoh-bridge-ros2dds -e tcp/<IP_DU_PC>:7447
```

### Pas de communication entre station et robots
```bash
# Vérifier la connectivité réseau
docker exec server_labo ping lm1335.local
docker exec server_labo nc -zv lm1335.local 22

# Vérifier que le port 7447 est ouvert
docker exec server_labo netstat -tuln | grep 7447
```

## 🔧 Configuration manuelle (si nécessaire)

Si vous préférez configurer manuellement, vous pouvez désactiver l'installation automatique et le faire vous-même en suivant les instructions dans la documentation officielle de Zenoh.

## 📚 Ressources

- [Zenoh Bridge ROS2DDS](https://github.com/eclipse-zenoh/zenoh-plugin-ros2dds)
- [CycloneDDS](https://cyclonedds.io/)
- [ROS2 Middleware](https://docs.ros.org/en/humble/Concepts/About-Different-Middleware-Vendors.html)
