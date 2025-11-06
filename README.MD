# INF3995 – Lancement avec Docker

## Prérequis

* [Docker](https://docs.docker.com/get-docker/) installé sur votre machine
* [Docker Compose](https://docs.docker.com/compose/install/) (inclus dans Docker Desktop ou Docker CLI v2)

---

## Démarrage du projet

Depuis la racine du projet (`INF3995/`) :

```bash
docker compose up --build
```

* **--build** : reconstruit les images si nécessaire (ex. après modification des Dockerfile).
* Les logs des services (client + server) s’affichent dans le terminal.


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

# Arrêter le profil faites `Ctrl+C` puis
docker compose --profile labo down
```

---

### 2. Profil **VNC** – Simulation

```bash
# Lancer la simulation
docker compose --profile vnc up -d

# Vérifier si le client est bien démarré (attendre quelques secondes)
docker compose logs client --tail=20 2>&1 | tail -15

# Arrêter la simulation faites `Ctrl+C`puis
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

### Accès sur le réseau local (mDNS)

Le frontend est aussi exposé en HTTP sur le port 80 et annoncé en mDNS sous le nom `uvrobotics.local`.

- URL: [http://uvrobotics.local](http://uvrobotics.local)
- Le client utilise automatiquement `window.location.hostname` pour contacter l’API et les WebSockets sur `:8000`.

Pré-requis mDNS côté appareil:

- iOS/macOS: support natif (.local) — Safari recommandé.
- Windows: installer Bonjour (Apple Bonjour Print Services) pour résoudre `.local`.
- Linux: avahi-daemon et un résolveur mDNS.
- Android: certains navigateurs ne résolvent pas `.local` (Firefox fonctionne souvent mieux). Sinon utilisez l’IP du host.

Si `.local` ne marche pas:

- Utilisez l’IP de la machine: `http://<IP_HOST>` (ex: `http://192.168.x.x`).

---
