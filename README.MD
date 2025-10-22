# 🚀 INF3995 – Lancement avec Docker

## 📦 Prérequis

* [Docker](https://docs.docker.com/get-docker/) installé sur votre machine
* [Docker Compose](https://docs.docker.com/compose/install/) (inclus dans Docker Desktop ou Docker CLI v2)

---

## ▶️ Démarrage du projet

Depuis la racine du projet (`INF3995/`) :

```bash
docker compose up --build
```

* **--build** : reconstruit les images si nécessaire (ex. après modification des Dockerfile).
* Les logs des services (client + server) s’affichent dans le terminal.

---

## 🌐 Accès aux services

* **Frontend Angular** : [http://localhost:4200](http://localhost:4200)
* **Backend FastAPI** : [http://localhost:8000](http://localhost:8000)
* **Docs API (Swagger)** : [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🛑 Arrêter le projet

Dans le terminal où tourne Docker Compose, faites `Ctrl+C`, puis nettoyez les conteneurs avec :

```bash
docker compose down
```

---

## 🔄 Développement

* Les volumes montés (`./station_sol/client` et `./station_sol/server`) permettent de travailler en **live reload** :

  * Modifier du code Angular → le client se recharge automatiquement.
  * Modifier du code FastAPI → le serveur redémarre automatiquement grâce à `--reload`.


  # (une fois par session X)
xhost +local:root
docker compose --profile sim up


