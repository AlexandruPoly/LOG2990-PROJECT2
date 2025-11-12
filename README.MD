# INF3995 – Lancement avec Docker

## Prérequis

* [Docker](https://docs.docker.com/get-docker/) installé sur votre machine
* [Docker Compose](https://docs.docker.com/compose/install/) (inclus dans Docker Desktop ou Docker CLI v2)

---

## Démarrage du projet

Depuis la racine du projet (`INF3995-102/`) :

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
##  Outils de tests et linting

Afin de maintenir une qualité de code élevée, le projet inclut plusieurs outils de tests, de vérification de style et de formatage.

### Client (Angular / TypeScript)

Depuis le répertoire `station_sol/client/` :

#### Tests unitaires

Lancer la suite de tests (frameworks **Jasmine** et **Karma**) :

```bash
npm run test
``` 

#### Lint (ESLint)

Analyse statique du code TypeScript selon les règles du projet :
```bash
npm run lint
```

#### Formatage (Prettier)

Formate automatiquement le code selon les conventions définies :
```bash
npm run format
```

### Backend (Python / FastAPI)

Depuis la racine du projet :

#### Lint (Flake8)

Vérifie la conformité du code Python avec la [PEP 8](https://peps.python.org/pep-0008/) :
```bash
flake8 .
``` 

----------

## Conventions de codage

Afin d’assurer la cohérence et la lisibilité du code entre les différentes composantes du projet, les conventions suivantes sont adoptées :

### Python (Backend – FastAPI)

* **Guide officiel :** [PEP 8 – Style Guide for Python Code](https://peps.python.org/pep-0008/)
* **Docstrings :** [PEP 257 – Docstring Conventions](https://peps.python.org/pep-0257/)

**Principes clés :**

* Indentation de **4 espaces**, pas de tabulations.
* Nommage :

  * `snake_case` pour fonctions, variables, fichiers.
  * `PascalCase` pour classes.
  * `UPPER_SNAKE_CASE` pour constantes.
* Longueur de ligne maximale : **79 caractères**.
* Docstrings au format Google.
* Type hints obligatoires pour toutes les fonctions publiques.

---

### Angular / TypeScript (Frontend)

* **Guide officiel :** [Angular Style Guide](https://angular.io/guide/styleguide)
* **TypeScript Handbook :** [TypeScript Docs](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)

**Principes clés :**

* `PascalCase` pour classes, interfaces, enums.
* `camelCase` pour fonctions, variables et propriétés.
* `snake_case` pour champs d’API backend.
* Un composant par fichier (`.ts`, `.html`, `.scss`).
* Imports organisés par ordre logique (Angular core → externes → internes).

---

### HTML / SCSS

* **HTML Style Guide :** [Google HTML/CSS Style Guide](https://google.github.io/styleguide/htmlcssguide.html)
* **SCSS :** indentation de 2 espaces, classes en `kebab-case`.
* Séparation stricte du contenu (`.html`) et du style (`.scss`).

---

### Docker

* **Référence :** [Dockerfile Best Practices](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
* Une image = une responsabilité.
* Les variables sensibles (ex. mots de passe) sont toujours définies dans `.env` et jamais dans le Dockerfile.

---

