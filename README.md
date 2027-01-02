# Portfolio - Matis Chedru

Le code source de mon site personnel, en ligne sur [matis-chedru.fr](https://matis-chedru.fr).

Je suis en 2e année de BUT Informatique (parcours RACDV) à l'IUT de Montpellier-Sète. Plutôt que de partir d'un template ou d'un hébergement tout géré, j'ai préféré coder mon site moi-même et le faire tourner chez moi sur un Raspberry Pi. Ça me sert à la fois de vitrine pour mes recherches de stage/alternance, de portfolio d'apprentissage pour l'IUT et de terrain de jeu pour tester de la mise en prod.

## Ce qu'on trouve dessus

- **Présentation et projets** : mon parcours, mes projets de BUT et perso (contexte, ce que j'ai fait, choix techniques).
- **Portfolio d'apprentissage** : suivi des compétences et apprentissages critiques du BUT 2, avec une vue détaillée, une matrice croisée avec mes projets et un export PDF.
- **Chambre Noire** : ma galerie photo (surtout au Nikon D5300). Je peux envoyer de nouvelles photos directement depuis mon téléphone : les infos EXIF sont lues dans le navigateur, puis le serveur convertit les images en WebP et retire les coordonnées GPS avant de les enregistrer.
- **CV Studio** : un générateur de CV en A4 branché sur les mêmes données que le site, avec plusieurs variantes selon le poste visé et export PDF propre depuis le navigateur.
- **Bac à sable** : Blackjack Java (moteur POO et IA Monte-Carlo compilés en JavaScript via TeaVM) et IUT Guessr, un GeoGuessr fait maison avec 34 panoramas 360° du campus de l'IUT.
- **Contact** : un formulaire relié à la base SQLite avec notification quand je reçois un message.

## Comment c'est monté

Le front est fait avec React, Vite et Tailwind CSS, avec un fond 3D léger en Three.js qui se met en pause quand l'onglet n'est pas actif, et deux thèmes (sombre et clair).

Plutôt que de multiplier les services sur un Raspberry Pi, un seul serveur Node / Express (structuré en `routes`, `controllers`, `services`, `middlewares` et accès SQLite dans `server/db.js`) diffuse le site compilé et gère l'API (photos, contact et statut du Pi). Les données sont stockées dans une base SQLite embarquée et les images passent par Sharp.

Le tout tourne dans un conteneur Docker sur mon Raspberry Pi, exposé en HTTPS sur `matis-chedru.fr` via un tunnel Cloudflare sans aucun port ouvert sur ma box. À chaque push sur `main`, GitHub Actions lance d'abord le lint, les tests et le build côté cloud, puis un runner auto-hébergé sur le Pi reconstruit l'image, vérifie que le serveur répond bien et nettoie l'ancien cache Docker. Les données vivent hors du dépôt et sont sauvegardées chaque nuit sur Google Drive.

## Lancer le projet en local

Il faut Node.js (version 20 recommandée).

```bash
npm install
cp .env.example .env
```

Les variables nécessaires sont listées dans `.env.example` (port, mot de passe de gestion, webhook optionnel pour les notifications).

Pour bosser en local, il faut lancer le serveur API et le serveur Vite dans deux terminaux :

```bash
# Terminal 1 : API Express (port 3001)
npm run server

# Terminal 2 : front Vite
npm run dev
```

Pour compiler la version de production, lancer les tests ou vérifier le lint :

```bash
npm run build
npm test
npm run lint
```

## Contact

- Site : [matis-chedru.fr](https://matis-chedru.fr)
- LinkedIn : [linkedin.com/in/matis-chedru](https://www.linkedin.com/in/matis-chedru/)
- Email : matis.chedru@gmail.com
