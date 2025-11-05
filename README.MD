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


