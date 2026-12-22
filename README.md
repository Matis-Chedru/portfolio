# Portfolio de Matis Chedru

Site personnel ([matis-chedru.fr](https://matis-chedru.fr)), portfolio d'apprentissage (BUT 2 Informatique, parcours RACDV à l'IUT de Montpellier-Sète), galerie photo (Chambre Noire), CV imprimable et mini-jeu IUT Guessr. Le tout tourne dans un conteneur Docker auto-hébergé sur Raspberry Pi derrière un tunnel Cloudflare.

## Stack technique

- **Frontend** : React 19, Vite 8, Tailwind CSS 3, Framer Motion, Three.js (`@react-three/fiber`, `@react-three/drei`), Leaflet, Lenis
- **Backend** : Node 20, Express 5, SQLite (`sql.js`), Multer, Sharp (conversion WebP haute qualité et suppression des métadonnées GPS), Helmet, Compression
- **Déploiement** : Docker multi-stage (`node:20-slim`), Docker Compose, GitHub Actions sur runner self-hosted (Raspberry Pi)

## Lancer le projet en local

Installe les dépendances puis lance le serveur API et Vite dans deux terminaux :

```bash
npm install
cp .env.example .env
```

Terminal 1 (API Express sur le port 3001) :

```bash
npm run server
```

Terminal 2 (frontend Vite avec proxy `/api` et `/uploads` vers le port 3001) :

```bash
npm run dev
```

Commandes utiles :

```bash
npm run build   # Compile le frontend dans dist/
npm run lint    # Vérifie le code avec ESLint
```

## Variables d'environnement

Copie `.env.example` en `.env` puis adapte les valeurs :

| Variable | Par défaut | Rôle |
| --- | --- | --- |
| `PORT` | `3001` (`3000` en Docker) | Port d'écoute du serveur Express |
| `ADMIN_PASSWORD` | `matis-admin-dev` | Mot de passe pour `/admin` et l'upload photo sur `/photographie` |
| `ADMIN_SECRET` | dérivé du mot de passe | Clé secrète HMAC optionnelle pour signer les jetons de session |
| `CONTACT_WEBHOOK_URL` | vide | URL de webhook HTTP optionnelle (Discord, ntfy...) appelée à chaque message reçu |
| `PORTFOLIO_DATA_DIR` | `./data` | Dossier hôte monté sur `/app/data` (`/home/matis/portfolio-data` sur le Pi) |
| `GIT_SHA` | `dev` | Hash court du commit affiché dans le statut serveur |

Les données persistantes (base `portfolio.sqlite`, images dans `uploads/` et sauvegardes quotidiennes glissantes sur 7 jours dans `backups/`) sont stockées dans `data/` en local, et dans `/home/matis/portfolio-data/` sur le Raspberry Pi (hors du répertoire de travail du runner GitHub Actions). En production, les secrets sont lus depuis `/home/matis/portfolio-data/.env` (ou via les secrets GitHub Actions si absents).

## Déploiement sur Raspberry Pi

Chaque push sur `main` déclenche `.github/workflows/deploy.yml` sur le runner self-hosted :

1. Préparation de `/home/matis/portfolio-data/` (`uploads/`, `backups/`) et chargement de `/home/matis/portfolio-data/.env`.
2. Build de l'image Docker multi-stage avec le `GIT_SHA` du commit.
3. Redémarrage du conteneur via `docker compose up -d --remove-orphans` (port exposé uniquement sur `127.0.0.1:3000` pour `cloudflared`, limite mémoire `512m`, volume `/home/matis/portfolio-data:/app/data`).
4. Vérification automatique de `http://127.0.0.1:3000/api/health` avant nettoyage des anciennes images et du cache de build (`docker image prune -f` et `docker builder prune --keep-storage 2GB -f`).
