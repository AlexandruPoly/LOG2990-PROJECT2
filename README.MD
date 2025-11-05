# INF3995 – Lancement avec Docker

## Prérequis

* [Docker](https://docs.docker.com/get-docker/) installé sur votre machine
* [Docker Compose](https://docs.docker.com/compose/install/) (inclus dans Docker Desktop ou Docker CLI v2)

---

## Démarrage du projet

Depuis la racine du projet (`INF3995/`) :

### 1. Profil **labo** – Configurer la connexion

```bash
# Copier le fichier d'environnement exemple
cp .env.example .env

# Modifier avec le nom d'hôte du robot (exemple : lm1326.local)
nano .env
```

Exemple de configuration `.env` :

```bash
# format : lmXXXX.local
ROBOT_SSH_HOST=lm1335.local
ROBOT_SSH_PORT=22
ROBOT_SSH_USER=equipe202 # changer ici
ROBOT_SSH_PASS=h2025!

# Configuration ROS
ROS_DOMAIN_ID=169
ROS_LOCALHOST_ONLY=0
RMW_IMPLEMENTATION=rmw_fastrtps_cpp
```

Lancer le profil labo :

```bash
docker compose --profile labo up -d

# Vérifier les journaux pour confirmer la connexion
docker compose logs server_labo

# Arrêter le profil
docker compose --profile labo down
```

---

### 2. Profil **VNC** – Simulation

```bash
# Lancer la simulation
docker compose --profile vnc up -d

# Vérifier si le client est bien démarré (attendre quelques secondes)
docker compose logs client --tail=20 2>&1 | tail -15

# Arrêter la simulation
docker compose --profile vnc down
```

---

## Accès aux services

| Service                     | URL                                                      |
| --------------------------- | -------------------------------------------------------- |
| Frontend Angular            | [http://localhost:4200](http://localhost:4200)           |
| Accès avec VNC viewer       | [http://localhost:5900](http://localhost:5900)           |
| Accès sans VNC viewer       | [http://localhost:6080](http://localhost:6080)           |
| Backend FastAPI             | [http://localhost:8000](http://localhost:8000)           |
| Documentation API (Swagger) | [http://localhost:8000/docs](http://localhost:8000/docs) |

---
