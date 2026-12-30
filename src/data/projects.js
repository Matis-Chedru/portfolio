export const projectsData = [
  {
    slug: 'portfolio-auto-heberge',
    title: 'Portfolio auto-hébergé',
    subtitle: 'Site React, Express et SQLite hébergé chez moi sur Raspberry Pi, déployé automatiquement depuis GitHub et sauvegardé chaque nuit.',
    category: 'Personnel',
    contextBadge: 'Projet personnel · En ligne',
    coverImage: '/projects/portfolio-home.webp',
    period: '2026',
    duration: 'Continu',
    team: 'Solo',
    client: 'Projet personnel',
    stack: [
      'React 19',
      'Node 20',
      'Express 5',
      'SQLite (sql.js)',
      'Sharp',
      'Multer',
      'Three.js',
      'Docker',
      'Cloudflare Tunnel',
      'GitHub Actions',
      'rclone',
    ],
    featured: true,
    summary:
        "J'ai codé ce portfolio de zéro sans partir d'un template, puis je l'ai mis en ligne directement depuis mon Raspberry Pi à la maison. Le site tourne dans un conteneur Docker derrière un tunnel Cloudflare, se met à jour tout seul dès que je pousse sur GitHub et sauvegarde ses données sur Google Drive.",
    context:
        "Je ne voulais ni utiliser un template tout fait ni poser mon site sur un hébergeur qui gère tout en coulisses. L'objectif était de comprendre concrètement comment fonctionne une mise en production complète, du nom de domaine jusqu'aux sauvegardes. Je voulais aussi pouvoir ajouter mes photos depuis mon téléphone sans avoir à toucher au code.",
    objectives: [
      'Construire une interface sobre avec un thème sombre, un thème clair et une navigation rapide au clavier.',
      'Stocker mes photos et les messages du formulaire de contact dans une base SQLite gérée depuis un espace privé.',
      'Rendre le site accessible en HTTPS sur matis-chedru.fr sans ouvrir aucun port sur ma box internet.',
      'Automatiser la mise en ligne à chaque push sur main et planifier des sauvegardes hors du Raspberry Pi.',
    ],
    personalContribution: [
      {
        title: 'Interface React et outils du site',
        detail:
            "J'ai mis en place le changement de thème (Nuit et Papier) avec des variables CSS, un fond 3D léger en Three.js qui se met en pause dès qu'on change d'onglet, et une barre de recherche accessible avec Ctrl+K. Le site embarque aussi ma galerie photo avec envoi depuis mobile, un outil pour générer mon CV au format A4 et un espace d'administration.",
      },
      {
        title: 'Serveur Express, base SQLite et gestion des images',
        detail:
            "Plutôt que de séparer le front et le back sur plusieurs services, un seul serveur Node 20 diffuse le site compilé et gère l'API. Quand j'envoie des photos, elles sont passées en WebP avec Sharp, redimensionnées à 2800 px maximum et nettoyées de leurs coordonnées GPS. L'accès admin est protégé par un jeton signé, avec des en-têtes de sécurité, une limitation de requêtes basée sur la vraie IP du visiteur et des notifications Discord pour les nouveaux messages.",
      },
      {
        title: 'Conteneur Docker, tunnel Cloudflare et déploiement auto',
        detail:
            "L'application est construite via un Dockerfile multi-stage puis lancée dans un conteneur plafonné à 512 Mo de RAM, qui n'écoute qu'en local. C'est un tunnel Cloudflare qui expose matis-chedru.fr en HTTPS. Sur le Pi, un runner GitHub Actions reconstruit le conteneur à chaque mise à jour de la branche main, vérifie que le serveur répond bien avant de valider, puis nettoie l'ancien cache Docker.",
      },
      {
        title: 'Sauvegardes nocturnes hors du Raspberry Pi',
        detail:
            "Les données et les images sont stockées dans un dossier indépendant du dépôt pour survivre aux redéploiements. Chaque nuit à 3h, un timer systemd lance un script Python qui fait une copie propre de la base SQLite à chaud, synchronise le tout vers Google Drive via rclone avec 30 jours d'historique, et m'envoie une alerte sur Discord en cas d'échec.",
      },
    ],
    contributionShare: 'Projet réalisé seul de bout en bout (code, Docker, serveur Pi et sauvegardes)',
    technicalHighlights: [
      {
        title: 'Tout faire tenir sur un Raspberry Pi',
        detail:
            "En embarquant SQLite directement dans le serveur Express, j'évite de faire tourner un moteur de base de données en plus. Le conteneur reste léger et laisse de la marge pour les autres services qui tournent sur le Pi.",
      },
      {
        title: 'Le bug des droits root sur les données',
        detail:
            "Au départ, le dossier de données se trouvait dans le répertoire de travail du runner GitHub. Docker y écrivait en root, ce qui faisait planter les déploiements suivants au moment du checkout. Sortir les données dans un volume dédié à côté du dépôt a réglé le problème proprement.",
      },
      {
        title: 'Alléger la page dès l’arrivée',
        detail:
            "Three.js et le générateur de CV pèsent assez lourd. J'ai découpé le build Vite par morceaux pour que ces scripts ne se chargent que quand le visiteur en a besoin, ce qui garde le premier affichage rapide.",
      },
    ],
    proofs: [
      {
        type: 'image',
        title: 'Le Raspberry Pi qui héberge le site',
        caption:
            'Le serveur installé chez moi dans son boîtier ventilé, branché en Ethernet derrière le tunnel Cloudflare.',
        image: '/easter-egg/raspberry-pi.webp',
      },
      {
        type: 'architecture',
        title: 'Chaîne complète de production sur Raspberry Pi',
        caption:
            "Du navigateur jusqu'aux sauvegardes sur Google Drive. Cliquez sur une brique pour voir le détail.",
        image: null,
        items: [
          {
            label: 'Front React & Vite',
            detail: "L'interface du site, la galerie photo et le générateur de CV.",
            more: "Le build est découpé pour éviter de charger Three.js et l'éditeur de CV dès l'arrivée sur la page. Côté galerie, la lecture des infos EXIF se fait directement dans le navigateur pour alléger l'envoi depuis téléphone.",
          },
          {
            label: 'Tunnel Cloudflare',
            detail: 'Expose matis-chedru.fr en HTTPS sans ouvrir de port sur la box.',
            more: "Le service cloudflared sur le Pi ouvre une connexion sortante chiffrée vers Cloudflare, qui renvoie le trafic en local sur le port 3000. Mon adresse IP reste masquée et la box reste fermée.",
          },
          {
            label: 'Serveur Express & sécurité',
            detail: "Sert l'application, les routes API et le traitement des photos.",
            more: "Comme tout passe par Cloudflare, Express lit l'en-tête cf-connecting-ip pour appliquer le rate-limiting sur la vraie IP du visiteur. Sharp compresse chaque photo en WebP et retire les données GPS avant stockage.",
          },
          {
            label: 'SQLite & volume dédié',
            detail: 'Stockage léger de la base et des photos hors du code source.',
            more: "Sortir la base et les images du dossier du runner évite qu'elles soient écrasées lors d'un redéploiement et supprime les conflits de permissions entre Docker et Git.",
          },
          {
            label: 'Déploiement GitHub Actions',
            detail: 'Reconstruction automatique du conteneur à chaque push sur main.',
            more: "Le runner installé sur le Pi reconstruit l'image, vérifie que la route de santé répond bien et purge les anciens caches Docker. Ça m'a évité de saturer la carte SD après avoir déjà accumulé 15 Go d'images inutiles.",
          },
          {
            label: 'Sauvegardes Google Drive',
            detail: 'Copie automatique de la base et des uploads chaque nuit à 3h.',
            more: "Au lieu de copier le fichier SQLite brutalement au risque de le corrompre, un script Python utilise .backup() pour faire un snapshot propre, puis rclone envoie le tout sur Drive avec 30 jours d'historique.",
          },
        ],
      },
      {
        type: 'metrics',
        title: 'Repères de production',
        caption:
            'Quelques chiffres concrets de la configuration qui tourne actuellement sur matis-chedru.fr.',
        image: null,
        stats: [
          { value: '512 Mo', label: 'plafond RAM du conteneur' },
          { value: '0', label: 'port ouvert sur la box' },
          { value: '30 jours', label: 'd’historique sur Drive' },
          { value: '1', label: 'seul conteneur pour front et API' },
        ],
      },
    ],
    learnings: {
      technical: [
        "Gérer une mise en production complète sur une machine perso, y compris les détails qu'on ne voit pas en local comme la purge du cache Docker (15 Go libérés sur la carte SD).",
        "Sécuriser un serveur placé derrière un proxy Cloudflare : récupérer la vraie IP client pour le rate-limiting, signer l'accès admin et nettoyer les métadonnées des images.",
        'Automatiser des sauvegardes SQLite propres à chaud sans couper le site, puis les surveiller avec une alerte Discord.',
      ],
      human: [
        "Arrêter de coder directement sur main : prendre le réflexe de passer par des branches, tester en local et déployer seulement quand c'est stable.",
        "Savoir faire plus simple quand une idée complique tout pour rien. J'ai testé quatre fonds 3D différents avant de garder le plus sobre.",
      ],
    },
    competenceRefs: [
      { comp: 'C1', acId: 'C1-N2-AC2', label: 'C1 · AC2 - Thèmes, contraste & ergonomie' },
      { comp: 'C3', acId: 'C3-N2-AC1', label: 'C3 · AC1 - API REST Express 5 & client React' },
      { comp: 'C3', acId: 'C3-N2-AC2', label: 'C3 · AC2 - Docker, Cloudflare Tunnel & CI/CD Pi' },
      { comp: 'C3', acId: 'C3-N2-AC3', label: 'C3 · AC3 - HMAC, Helmet/CSP & rate-limiting' },
      { comp: 'C4', acId: 'C4-N2-AC1', label: 'C4 · AC1 - SQLite & backups Drive (rclone)' },
      { comp: 'C4', acId: 'C4-N2-AC4', label: 'C4 · AC4 - Sharp, Multer & métadonnées EXIF' },
      { comp: 'C2', acId: 'C2-N2-AC4', label: 'C2 · AC4 - Auto-hébergement léger sur RPi' },
    ],
    links: {
      github: 'https://github.com/Matis-Chedru/portfolio',
      live: 'https://matis-chedru.fr',
      play: null,
      note: null,
    },
  },
  {
    slug: 'sae-alumni-prea',
    title: 'Plateforme Alumni - PREA',
    subtitle: 'Application web pour centraliser les anciens diplômés des 8 départements de l’IUT.',
    category: 'Académique',
    contextBadge: 'SAÉ 3.A · BUT 2 S3',
    coverImage: '/projects/alumni-dashboard.webp',
    period: 'Sept. - Déc. 2026',
    duration: '1 semestre (4 sprints Scrum)',
    team: 'Équipe de 6 étudiants',
    client: 'M. Vignal - PREA (IUT de Montpellier-Sète)',
    stack: ['PHP 8.4', 'PostgreSQL', 'Docker', 'Bulma 1.0', 'JS ES6', 'PL/pgSQL', 'GitLab'],
    featured: true,
    summary:
        "Développée à 6 en PHP sans framework, cette application permet au PREA de réunir les anciens étudiants de l'IUT au même endroit, de gérer les inscriptions et les doublons, et de publier des offres et des événements dans le respect du RGPD.",
    context:
        "Le Pôle Relations Entreprises et Alternance (PREA) de l'IUT de Montpellier-Sète nous a commandé un outil pour remplacer des suivis d'anciens étudiants éparpillés dans plusieurs fichiers. Il fallait réunir les 8 départements sur une même plateforme, séparer les accès selon le profil (visiteur, alumni, responsable de département, PREA, admin), respecter le RGPD et déployer le tout sur le serveur webinfo de l'IUT.",
    objectives: [
      "Centraliser les profils des anciens diplômés, y compris ceux passés par plusieurs départements de l'IUT.",
      'Proposer un formulaire de candidature spontanée avec un suivi de demande par lien unique.',
      'Détecter les doublons potentiels pour laisser un humain trancher entre un homonyme et un double diplôme.',
      'Permettre de publier et consulter des événements et des offres (stage, alternance, emploi) ciblés par département.',
      'Sécuriser les comptes et les données (gestion des rôles, protection contre la force brute, double authentification et requêtes préparées).',
    ],
    personalContribution: [
      {
        title: 'Environnement Docker et mise en ligne sur webinfo',
        detail:
            "J'ai monté la configuration Docker (Apache, PHP 8.4, PostgreSQL et Mailpit pour tester les e-mails en local) pour que toute l'équipe travaille dans le même environnement. J'ai aussi géré une bonne partie du débogage lors du déploiement sur le serveur de l'IUT, où il a fallu adapter les chemins relatifs, les droits d'écriture sur le cache et l'envoi des mails de double authentification.",
      },
      {
        title: 'Connexion et protection anti brute-force',
        detail:
            "J'ai réalisé la page de connexion et ajouté un blocage progressif après plusieurs mots de passe ratés pour limiter les tentatives automatisées.",
      },
      {
        title: 'Candidature spontanée et gestion des doublons',
        detail:
            "J'ai codé le formulaire public avec le filtrage des diplômes par département en JavaScript, suivi d'une page de suivi par token. Côté validation, j'ai développé la détection de doublons entre les comptes existants et les demandes en attente : un comparateur dans une modale permet soit de fusionner un nouveau diplôme sur le bon compte (par exemple un ancien passé par INFO puis GEA), soit de créer une fiche séparée s'il s'agit d'un homonyme.",
      },
      {
        title: 'Charte graphique, tableau de bord et revue des demandes',
        detail:
            "J'ai intégré la feuille de style commune, retravaillé le tableau de bord pour qu'il s'adapte au rôle connecté, et développé la page qui sert à examiner les candidatures avec recherche, filtres, tri sur plusieurs colonnes, pagination et actions groupées.",
      },
      {
        title: 'Modules Événements et Offres',
        detail:
            "J'ai conçu l'affichage des événements en cartes avec leur barre de filtres, leur fenêtre de détail et la corbeille admin. Pour les offres, j'ai pris en charge la partie complète, de la base de données jusqu'à l'interface : formulaire avec sélection de plusieurs départements, expiration automatique à 60 jours, double confirmation avant suppression et archivage logique en base.",
      },
      {
        title: 'Tests sur la base de données',
        detail:
            "J'ai vérifié le bon fonctionnement des triggers PL/pgSQL et des clés étrangères lors de la recette, en particulier sur les liens entre publications, événements, offres et départements ciblés.",
      },
    ],
    contributionShare: 'Environ 21 à 22 % du projet (dépôt GitLab en équipe de 6)',
    technicalHighlights: [
      {
        title: 'Un framework MVC léger codé à la main',
        detail:
            "On n'avait pas le droit aux frameworks comme Symfony ou Laravel. L'application repose donc sur notre propre base PHP 8.4 : chargement automatique des classes, routes et droits déclarés par attributs, et injection de dépendances par réflexion.",
      },
      {
        title: 'Héritage de tables sous PostgreSQL',
        detail:
            "Pour éviter de dupliquer les colonnes entre les différents types d'utilisateurs et de publications, la base utilise l'héritage natif de PostgreSQL, complété par des vues, des contraintes de vérification et des triggers PL/pgSQL.",
      },
      {
        title: 'Quatre sprints Scrum face à un vrai commanditaire',
        detail:
            "On s'est organisés en 4 sprints avec points quotidiens, tableau Trello estimé en points d'effort et démonstrations régulières devant M. Vignal. Sur GitLab, chaque fonctionnalité passait par sa propre branche et une Merge Request relue avant fusion.",
      },
    ],
    proofs: [
      {
        type: 'image',
        title: 'Tableau de bord administrateur',
        caption:
            'Accès centralisé aux candidatures en attente, à l’annuaire des comptes, aux offres et aux événements.',
        image: '/projects/alumni-dashboard.webp',
      },
      {
        type: 'image',
        title: 'Page de connexion et accès aux candidatures',
        caption:
            'Écran d’authentification protégé contre la force brute, avec lien direct vers le dépôt de candidature spontanée.',
        image: '/projects/alumni-connexion.webp',
      },
      {
        type: 'architecture',
        title: 'Architecture MVC maison',
        caption:
            "Comment une requête traverse l'application, du navigateur jusqu'à PostgreSQL. Cliquez sur une brique pour voir le détail.",
        image: null,
        items: [
          {
            label: 'Interface navigateur',
            detail: 'Vues HTML, Bulma et JavaScript natif sans framework front.',
            more: "Le filtrage des diplômes par département, l'autocomplétion multi-départements sur les offres et le comparateur de doublons s'appuient sur du JS natif et les balises <dialog>, ce qui évite d'ajouter des dépendances côté client.",
          },
          {
            label: 'Routeur & droits d’accès',
            detail: "Vérifie l'URL demandée et le rôle avant d'exécuter un contrôleur.",
            more: "Les routes et les rôles autorisés sont posés directement en attributs PHP 8 sur les méthodes. Ça évite d'oublier une vérification de permission dans un contrôleur et rend le code plus simple à relire à 6.",
          },
          {
            label: 'Injection de dépendances',
            detail: 'Instancie automatiquement les contrôleurs et leurs services.',
            more: 'Plutôt que de passer les repositories à la main partout, un petit conteneur basé sur ReflectionClass résout les dépendances en chaîne à chaque requête.',
          },
          {
            label: 'Objets métier & validation',
            detail: "Contrôle les données envoyées avant qu'elles touchent la base.",
            more: "Sur les offres, un Builder vérifie les champs obligatoires et applique la date d'expiration par défaut à 60 jours. Les erreurs remontent proprement sur le formulaire sans perdre ce qui a déjà été saisi.",
          },
          {
            label: 'Repositories & transactions',
            detail: 'Centralise les requêtes SQL préparées et les écritures multiples.',
            more: "L'enregistrement d'une offre passe dans une transaction pour synchroniser les départements ciblés en même temps. Pour les parcours alumni, ON CONFLICT DO UPDATE évite de créer des lignes en double lors d'une fusion.",
          },
          {
            label: 'Base PostgreSQL',
            detail: 'Stocke les comptes, parcours, offres et événements des 8 départements.',
            more: "L'héritage de tables factorise les champs communs entre les rôles et entre les publications. Les suppressions passent par un archivage logique côté applicatif, avec des triggers et contraintes pour garder la base cohérente.",
          },
        ],
      },
      {
        type: 'metrics',
        title: 'En quelques chiffres',
        caption:
            "Un semestre de travail en conditions proches d'un projet pro, avec des revues régulières devant le PREA.",
        image: null,
        stats: [
          { value: '6', label: 'étudiants dans l’équipe' },
          { value: '4', label: 'sprints avec revues client' },
          { value: '8', label: 'départements de l’IUT couverts' },
          { value: '~22 %', label: 'de contribution personnelle' },
        ],
      },
    ],
    learnings: {
      technical: [
        'Comprendre ce que font vraiment les frameworks en travaillant dans une architecture PHP maison (routage par attributs, réflexion et injection de dépendances).',
        'Gérer des cas concrets en SQL avancé : transactions sur plusieurs tables, gestion de doublons, héritage PostgreSQL et triggers.',
        "Déboguer un vrai déploiement sur un serveur mutualisé (webinfo), là où tout marchait pourtant très bien en local sous Docker.",
      ],
      human: [
        'Échanger avec un vrai commanditaire (M. Vignal) et ajuster nos priorités après chaque démonstration de sprint.',
        "Travailler à 6 sur le même dépôt GitLab : relire les Merge Requests des autres et régler les conflits sans casser le travail de l'équipe.",
        'Accepter de mettre de côté des options secondaires en fin de sprint pour livrer une version propre et utilisable.',
      ],
    },
    competenceRefs: [
      { comp: 'C3', acId: 'C3-N2-AC2', label: 'C3 · AC2 - Docker & Mailpit' },
      { comp: 'C3', acId: 'C3-N2-AC3', label: 'C3 · AC3 - Sécurité & anti brute-force' },
      { comp: 'C4', acId: 'C4-N2-AC1', label: 'C4 · AC1 - Héritage PostgreSQL & triggers' },
      { comp: 'C4', acId: 'C4-N2-AC2', label: 'C4 · AC2 - RGPD & confidentialité' },
      { comp: 'C5', acId: 'C5-N2-AC2', label: 'C5 · AC2 - Recueil client PREA' },
      { comp: 'C5', acId: 'C5-N2-AC4', label: 'C5 · AC4 - Scrum & suivi Trello' },
      { comp: 'C1', acId: 'C1-N2-AC1', label: 'C1 · AC1 - Modules Offres & Révision' },
      { comp: 'C6', acId: 'C6-N2-AC3', label: 'C6 · AC3 - Travail en équipe de 6' },
    ],
    links: {
      github: null,
      live: null,
      play: null,
      note: 'Dépôt GitLab privé (IUT Montpellier-Sète) - démo et captures disponibles sur demande.',
    },
  },
  {
    slug: 'dominion-seaside',
    title: 'Dominion Seaside',
    subtitle: 'Jeu de deck-building codé en Java 21 avec son interface JavaFX branchée par WebSockets.',
    category: 'Académique',
    contextBadge: 'SAÉ 2.01 · BUT 1 S2',
    coverImage: '/projects/dominion-seaside.webp',
    period: 'Mars - Juin 2026',
    duration: '1 semestre (2 phases)',
    team: 'Binôme (avec Tiphaine Greze)',
    client: 'IUT de Montpellier-Sète',
    stack: ['Java 21', 'JavaFX 21', 'WebSockets (Tyrus)', 'Maven', 'JUnit 5', 'MVC'],
    featured: true,
    summary:
        "Adaptation en Java du jeu de cartes Dominion et de son extension Seaside, réalisée en binôme. On a d'abord codé toute la logique de jeu et ses tests unitaires, avant d'y brancher une interface JavaFX indépendante.",
    context:
        "C'était le gros projet de fin de première année de BUT. On passait de petits exercices isolés à une vraie application structurée en deux temps : d'abord le moteur et les règles complexes des cartes Seaside (Duration, Reaction, Attack), puis l'interface graphique complètement séparée du moteur via WebSockets.",
    objectives: [
      'Organiser les règles de deck-building proprement en orienté objet (MVC, Observer et Façade).',
      "Intégrer les cartes de l'extension Seaside sans alourdir ni casser la boucle de jeu de base.",
      'Couvrir les cas tordus entre cartes avec des tests unitaires JUnit 5.',
      'Faire communiquer le moteur Java et le client graphique de façon asynchrone.',
    ],
    personalContribution: [
      {
        title: 'Boucle de jeu et contrôle des tours',
        detail:
            "J'ai géré le déroulement complet d'un tour de jeu (phases d'action, d'achat et de nettoyage) ainsi que l'enchaînement entre les joueurs.",
      },
      {
        title: 'Factorisation des cartes d’attaque',
        detail:
            "Beaucoup de cartes d'attaque partageaient la même logique pour cibler les adversaires et gérer les réactions. J'ai regroupé ce comportement dans une classe abstraite AttackCard pour arrêter de dupliquer le même code sur chaque carte.",
      },
      {
        title: 'Implémentation de cartes et tests unitaires',
        detail:
            "J'ai codé plusieurs cartes du jeu de base et de l'extension Seaside, puis écrit les tests JUnit 5 correspondants pour vérifier leurs effets combinés.",
      },
    ],
    contributionShare: 'Binôme à 50/50 (cartes Duration/Reaction et pioche asynchrone gérées par Tiphaine)',
    technicalHighlights: [
      {
        title: 'Moteur et interface totalement découplés',
        detail:
            "Le projet est divisé en deux modules Maven : dominion-backend d'un côté, dominion-javafx de l'autre. L'interface ne touche jamais aux données internes du jeu, tout passe par des messages JSON sur WebSockets.",
      },
      {
        title: 'Une hiérarchie POO pensée pour ajouter des cartes',
        detail:
            "En s'appuyant sur des classes abstraites et le polymorphisme, ajouter une nouvelle carte Seaside revient à décrire uniquement son effet spécifique sans retoucher le moteur.",
      },
    ],
    proofs: [
      {
        type: 'image',
        title: 'Plateau d’une partie sous JavaFX',
        caption:
            'Client graphique JavaFX connecté en WebSockets au moteur Java : main du joueur, tapis Seaside (Native Village, Island Mat) et cartes Royaume.',
        image: '/projects/dominion-seaside.webp',
      },
      {
        type: 'architecture',
        title: 'Séparation moteur et interface',
        caption:
            'Comment le client JavaFX dialogue avec la logique de partie. Cliquez sur une brique pour voir le détail.',
        image: null,
        items: [
          {
            label: 'Moteur Java (backend)',
            detail: 'Gère les règles, les piles de cartes, les tours et le serveur WebSocket.',
            more: "Toutes les règles vivent dans ce module Maven. On pouvait lancer et tester une partie complète sans même ouvrir l'interface graphique.",
          },
          {
            label: 'Échanges WebSocket',
            detail: 'Fait transiter les commandes des joueurs et les mises à jour du plateau.',
            more: "Le protocole asynchrone (Tyrus) permet au moteur de mettre un tour en pause en attendant qu'un joueur choisisse une carte à défausser ou une réaction.",
          },
          {
            label: 'Client JavaFX',
            detail: 'Affiche le plateau, la main du joueur et les écrans de sélection.',
            more: "Les vues observent l'état envoyé par le serveur et se rafraîchissent automatiquement, sans contenir aucune règle métier.",
          },
          {
            label: 'Tests JUnit 5',
            detail: "Vérifie que les interactions entre cartes ne cassent pas d'un ajout à l'autre.",
            more: "Dans un jeu comme Dominion, modifier une carte d'attaque peut vite casser une réaction codée deux semaines avant. Les tests ont servi de filet de sécurité pendant tout le semestre.",
          },
        ],
      },
      {
        type: 'metrics',
        title: 'Quelques repères',
        caption:
            "Le dépôt GitHub public inclut le diagramme UML de départ et des captures de l'interface.",
        image: null,
        stats: [
          { value: '2', label: 'modules Maven séparés' },
          { value: '2 phases', label: 'moteur puis interface JavaFX' },
          { value: '97 %', label: 'de code Java sur le dépôt' },
          { value: '50 / 50', label: 'répartition en binôme' },
        ],
      },
    ],
    learnings: {
      technical: [
        "Utiliser pour de vrai l'héritage, les classes abstraites et des patterns comme MVC ou Observer sur un projet qui dépasse quelques centaines de lignes.",
        "Mesurer l'utilité réelle des tests unitaires : sur des règles qui s'imbriquent, sans tests on réintroduit des bugs à chaque modification.",
        'Mettre en place une interface JavaFX qui discute en asynchrone avec un serveur via WebSockets.',
      ],
      human: [
        'Mieux découper le travail en binôme pour éviter de modifier les mêmes classes en même temps.',
        "Prendre le temps de faire un refactoring propre à deux quand le code commence à devenir lourd, plutôt que de continuer à empiler.",
      ],
    },
    competenceRefs: [
      { comp: 'C1', acId: 'C1-N2-AC3', label: 'C1 · AC3 - POO, MVC & Refactoring' },
      { comp: 'C1', acId: 'C1-N2-AC4', label: 'C1 · AC4 - Tests JUnit 5' },
      { comp: 'C2', acId: 'C2-N2-AC1', label: 'C2 · AC1 - Structures & états de jeu' },
      { comp: 'C3', acId: 'C3-N2-AC1', label: 'C3 · AC1 - WebSockets client/serveur' },
      { comp: 'C6', acId: 'C6-N2-AC3', label: 'C6 · AC3 - Travail en binôme' },
    ],
    links: {
      github: 'https://github.com/Matis-Chedru/Dominion-Project',
      live: null,
      play: null,
      note: null,
    },
  },
  {
    slug: 'party-on-the-deathfloor',
    title: 'Party on the Deathfloor',
    subtitle: 'Jeu 2D de gestion à ambiance horrifique créé en 30 heures pendant la Code Game Jam 2026.',
    category: 'Hackathon',
    contextBadge: 'Code Game Jam 2026',
    coverImage: '/projects/party-on-the-deathfloor.webp',
    period: 'Janv. 2026',
    duration: '30 heures non-stop',
    team: 'Équipe de 8 personnes',
    client: 'Édition Code Game Jam 2026',
    stack: ['Godot', 'GDScript', 'Git', 'Game Design'],
    featured: false,
    summary:
        "Prototype jouable développé en 30 heures sous Godot avec une équipe de 8 personnes, sur le principe d'un jeu 2D de gestion et de survie dans une ambiance horrifique.",
    context:
        "On avait 30 heures d'affilée pour partir d'un thème imposé, inventer un concept, le coder et le sonoriser. Avec la fatigue qui monte au fil du week-end, il faut se coordonner vite et accepter de couper tout ce qui ne tiendra pas dans le chrono.",
    objectives: [
      'Trouver rapidement une boucle de jeu faisable en 30 heures autour du thème imposé.',
      'Synchroniser le travail entre code, game design, graphismes et audio.',
      'Livrer une version stable et jouable avant la fin du week-end.',
    ],
    personalContribution: [
      {
        title: 'Mécaniques de gameplay sous Godot',
        detail:
            "J'ai codé une partie des interactions et de la logique de gestion en GDScript directement dans la boucle du jeu.",
      },
      {
        title: 'Intégration audio',
        detail:
            "J'ai relié les effets sonores et les ambiances aux événements du jeu pour renforcer le côté horrifique au bon moment.",
      },
    ],
    contributionShare: 'Équipe de 8 personnes (développement gameplay et intégration audio de mon côté)',
    technicalHighlights: [
      {
        title: 'Travailler à 8 sur le même projet Godot',
        detail:
            "En découpant le jeu en scènes indépendantes reliées par des signaux Godot, chacun a pu avancer sur son bout sans passer son temps à régler des conflits Git.",
      },
    ],
    proofs: [
      {
        type: 'image',
        title: 'Menu principal du jeu',
        caption:
            'Écran d’accueil du prototype réalisé en 30 heures sous Godot avec l’équipe DuckS3 pendant la Code Game Jam 2026.',
        image: '/projects/party-on-the-deathfloor.webp',
      },
      {
        type: 'image',
        title: 'Gestion de la salle pendant la première nuit',
        caption:
            'Vue en partie avec la jauge d’ambiance, le pad sonore et l’alerte de police à surveiller.',
        image: '/projects/party-on-the-deathfloor-ingame.webp',
      },
      {
        type: 'metrics',
        title: 'En bref',
        caption: "Un sprint court où il faut aller à l'essentiel pour rendre un jeu qui tourne.",
        image: null,
        stats: [
          { value: '30 h', label: 'de création en continu' },
          { value: '8', label: 'personnes dans l’équipe' },
          { value: '1', label: 'prototype jouable rendu à l’heure' },
        ],
      },
    ],
    learnings: {
      technical: [
        'Découper un projet Godot en scènes et signaux propres pour limiter les conflits Git quand on est nombreux dessus.',
        'Ajuster rapidement les paramètres de gameplay après chaque petit test en interne.',
      ],
      human: [
        'Se comprendre vite avec des profils différents (code, visuel, son) même en plein milieu de la nuit.',
        "Couper les idées en trop dès qu'on voit qu'elles mettent en danger le rendu final.",
      ],
    },
    competenceRefs: [
      { comp: 'C6', acId: 'C6-N2-AC3', label: 'C6 · AC3 - Équipe pluridisciplinaire de 8' },
      { comp: 'C5', acId: 'C5-N2-AC3', label: 'C5 · AC3 - Faisabilité en 30h' },
    ],
    links: {
      github: null,
      live: null,
      play: null,
      download: 'https://drive.google.com/file/d/1YyGlA7zdqEj6Nx-oYVB5Nb9HqkNWs0_k/view?usp=sharing',
      note: 'Archive jouable du prototype disponible en téléchargement sur Google Drive.',
    },
  },
  {
    slug: 'village-numerique-resistant',
    title: 'Le Village Numérique Résistant',
    subtitle: 'Application web ludique réalisée en une nuit pour la Nuit de l’Info 2025.',
    category: 'Hackathon',
    contextBadge: 'Nuit de l’Info 2025',
    coverImage: '/projects/ndi-village.webp',
    period: 'Déc. 2025',
    duration: '1 nuit (~15 heures)',
    team: 'Équipe étudiante',
    client: 'Défi national Nuit de l’Info',
    stack: ['Next.js', 'React', 'Docker', 'UI/UX'],
    featured: false,
    summary:
        "Site web gamifié développé en équipe en une quinzaine d'heures pendant la Nuit de l'Info 2025, puis mis en ligne avec Docker avant le lever du jour.",
    context:
        "Le principe de la Nuit de l'Info est simple : le sujet tombe en début de soirée et on a jusqu'au petit matin pour livrer une application web en ligne. Il faut vite cadrer l'idée, répartir les écrans et garder du temps pour le déploiement.",
    objectives: [
      'Comprendre le sujet et se répartir les fonctionnalités dès la première heure.',
      'Construire une interface claire avec une approche ludique.',
      'Mettre le site en ligne proprement avant la clôture au matin.',
    ],
    personalContribution: [
      {
        title: 'Intégration front-end sous Next.js',
        detail:
            "J'ai développé une partie des pages et des composants interactifs de l'interface en Next.js et React.",
      },
      {
        title: 'Mise en conteneur Docker',
        detail:
            "J'ai préparé la configuration Docker pour déployer le projet proprement sans perdre de temps en fin de nuit sur des problèmes d'environnement.",
      },
    ],
    contributionShare: 'Travail en équipe sur un sprint d’une nuit',
    technicalHighlights: [
      {
        title: 'Passer par Docker pour sécuriser le rendu',
        detail:
            "Conteneuriser l'application tôt dans la nuit nous a évité les mauvaises surprises classiques au moment de la mettre en ligne à 6h du matin.",
      },
    ],
    proofs: [
      {
        type: 'image',
        title: 'Interface du Village Numérique Résistant',
        caption:
            'Page principale sous Next.js avec la jauge collective d’outils libérés, les partages d’alternatives libres et le classement des contributeurs.',
        image: '/projects/ndi-village.webp',
      },
      {
        type: 'image',
        title: 'Mini-jeu Snake intégré autour de Tux',
        caption:
            'Petit jeu caché accessible depuis l’interface pour renforcer le côté ludique demandé pendant la Nuit de l’Info.',
        image: '/projects/ndi-snake.webp',
      },
      {
        type: 'metrics',
        title: 'Le format du défi',
        caption: 'Une seule nuit pour concevoir, coder et mettre en production.',
        image: null,
        stats: [
          { value: '15 h', label: 'de développement de nuit' },
          { value: 'Next.js', label: 'découvert en conditions réelles' },
          { value: 'Docker', label: 'pour un déploiement sans surprise' },
        ],
      },
    ],
    learnings: {
      technical: [
        'Mettre les mains dans Next.js pour la première fois sur un vrai projet à livrer.',
        'Préparer un déploiement Docker rapide quand le temps est compté.',
      ],
      human: [
        'Répartir les tâches de façon réaliste quand chaque heure compte.',
        'Rester efficace et garder une bonne entente en équipe malgré la nuit blanche.',
      ],
    },
    competenceRefs: [
      { comp: 'C3', acId: 'C3-N2-AC2', label: 'C3 · AC2 - Déploiement Docker' },
      { comp: 'C5', acId: 'C5-N2-AC4', label: 'C5 · AC4 - Pilotage sous urgence' },
      { comp: 'C6', acId: 'C6-N2-AC2', label: 'C6 · AC2 - Intégration rapide en équipe' },
    ],
    links: {
      github: null,
      live: null,
      play: null,
      note: 'Dépôt d’équipe non public sur mon profil personnel.',
    },
  },
  {
    slug: 'blackjack-java-engine',
    title: 'Blackjack Engine & IA Monte-Carlo',
    subtitle: 'Moteur de Blackjack en Java passé du procédural à la POO, avec une IA basée sur Monte-Carlo.',
    category: 'Académique',
    contextBadge: 'SAÉ 1.01 & 1.02 · BUT 1 S1',
    coverImage: '/projects/blackjack-web.webp',
    period: 'Oct. 2025 - Janv. 2026',
    duration: '1 semestre',
    team: 'Binôme (avec Tiphaine Greze)',
    client: 'IUT de Montpellier-Sète',
    stack: ['Java 17', 'TeaVM', 'POO', 'Probabilités', 'Simulation Monte-Carlo', 'CLI'],
    featured: false,
    summary:
        "Un jeu de Blackjack complet en console (sabot de 1 à 8 paquets et règles de casino), développé en binôme. Le dépôt conserve volontairement la première version procédurale à côté de la refonte en orienté objet, accompagnée d'une IA probabiliste. Le moteur Java tourne désormais aussi directement dans le navigateur grâce à TeaVM.",
    context:
        "Premier vrai projet de développement et de probabilités en BUT 1. On a laissé l'ancien code procédural (src/legacy) dans le dépôt à côté de la version finale en POO (src/oop) pour rendre visible l'évolution de notre façon de structurer un programme sur un semestre.",
    objectives: [
      'Reproduire les règles complètes du Blackjack en console (Hit, Stand, Double Down, Insurance, Surrender) sur un sabot de plusieurs paquets.',
      "Blinder les saisies clavier pour éviter qu'une mauvaise entrée fasse planter la partie.",
      "Ajouter une IA capable d'estimer le meilleur coup à jouer à partir de simulations.",
    ],
    personalContribution: [
      {
        title: 'Déroulement des parties, mises et saisies',
        detail:
            "J'ai codé les classes BlackjackGame et Player, la gestion des mises, le calcul des gains ou remboursements et la validation de toutes les entrées utilisateur en console.",
      },
      {
        title: 'Branchement de l’IA dans le jeu',
        detail:
            "J'ai relié la matrice d'espérance de gain calculée par Monte-Carlo au déroulement des parties, aussi bien en mode interactif qu'en mode simulation.",
      },
    ],
    contributionShare: 'Binôme avec Tiphaine Greze (classes Card, Shoe, Hand, Dealer et matrices Monte-Carlo de son côté)',
    technicalHighlights: [
      {
        title: 'Comparer avant et après dans le même dépôt',
        detail:
            'Passer de deux gros fichiers procéduraux dans src/legacy/ à dix classes spécialisées dans src/oop/ montre concrètement ce que change le découpage orienté objet sur la lisibilité.',
      },
      {
        title: 'Prendre une décision par 100 000 simulations',
        detail:
            "L'IA pré-calcule 100 000 tours de croupier selon la méthode de Monte-Carlo pour estimer l'espérance de gain de chaque coup et choisir l'option la plus rentable.",
      },
    ],
    proofs: [
      {
        type: 'image',
        title: 'Table jouable dans le navigateur (TeaVM)',
        caption:
            'Notre moteur Java compilé en JavaScript avec l’affichage en direct des probabilités et de l’espérance de gain calculées par IA.java.',
        image: '/projects/blackjack-web.webp',
      },
      {
        type: 'image',
        title: 'Version console Java d’origine',
        caption:
            'Configuration d’une session multi-joueurs (humain et IA) sur un sabot de 6 paquets dans le terminal.',
        image: '/projects/blackjack-cli.webp',
      },
      {
        type: 'architecture',
        title: 'Passage de src/legacy à src/oop',
        caption:
            'Comment le programme a été découpé entre le début et la fin du semestre. Cliquez sur une brique pour voir le détail.',
        image: null,
        items: [
          {
            label: 'Version initiale (src/legacy)',
            detail: 'Les deux fichiers procéduraux écrits en début de semestre.',
            more: "Tout était empilé dans quelques grosses méthodes dans Blackjack.java et ExtendedBlackjack.java. Garder ce dossier montre d'où on est partis avant de passer à l'objet.",
          },
          {
            label: 'Cartes et sabot',
            detail: 'Les classes Card, CardSequence, Shoe et Hand.',
            more: 'Isoler le sabot (1 à 8 paquets) et le calcul des mains a simplifié la gestion des As et des règles spéciales sans polluer le reste du code.',
          },
          {
            label: 'Partie et interface console',
            detail: 'Player, Dealer, BlackjackGame, UserInterface et BlackjackMain.',
            more: "Séparer l'affichage console de la logique de partie a permis d'enchaîner des milliers de tours automatiques pour tester l'IA sans bloquer sur les saisies.",
          },
          {
            label: 'IA Monte-Carlo',
            detail: 'Estime le coup le plus rentable à partir de 100 000 tirages simulés.',
            more: "Plutôt que de coder un tableau de règles figé à la main, IA.java s'appuie sur les probabilités issues des simulations pour maximiser l'espérance de gain.",
          },
        ],
      },
    ],
    learnings: {
      technical: [
        'Découper un programme Java en petites classes qui ont chacune un seul rôle, au lieu de tout tasser dans le main.',
        "Utiliser des probabilités et l'espérance de gain dans du code concret plutôt que seulement sur feuille.",
      ],
      human: [
        'Prendre de bonnes habitudes de travail sur Git en binôme dès le premier semestre.',
      ],
    },
    competenceRefs: [
      { comp: 'C1', acId: 'C1-N2-AC3', label: 'C1 · AC3 - Transition legacy -> POO' },
      { comp: 'C2', acId: 'C2-N2-AC2', label: 'C2 · AC2 - Simulation Monte-Carlo' },
    ],
    links: {
      github: 'https://github.com/Matis-Chedru/blackjack-java-engine',
      live: null,
      play: '/jeux/blackjack',
      note: null,
    },
  },
  {
    slug: 'sae-106-ia-travail',
    title: "L'IA au travail - Dossier web",
    subtitle: "Site statique multi-pages autour de l'impact de l'intelligence artificielle sur l'emploi, réalisé à 5 en premier semestre de BUT.",
    category: 'Académique',
    contextBadge: 'SAÉ 1.06 · BUT 1 S1',
    coverImage: '/projects/sae-106.webp',
    period: 'Nov. - Déc. 2025',
    duration: 'Quelques semaines',
    team: 'Équipe de 5 étudiants',
    client: 'IUT de Montpellier-Sète',
    stack: ['HTML5', 'CSS3', 'Responsive', 'GitLab'],
    featured: false,
    summary:
        "Dossier web sur la controverse de l'IA face à l'emploi, réalisé à 5 pour la SAÉ 1.06. On a combiné un travail de recherche documentaire avec un site statique de 5 pages en HTML et CSS purs, hébergé ici en version d'origine.",
    context:
        "En première année de BUT, la SAÉ 1.06 demandait de traiter un sujet économique, écologique et sociétal sous forme de dossier documenté. On a choisi de travailler sur l'impact de l'IA sur le travail et de présenter nos parties à travers un vrai site multi-pages plutôt qu'un simple PDF.",
    objectives: [
      'Structurer une recherche documentaire sur les transformations du travail liées à l’IA.',
      'Concevoir un site de 5 pages cohérent avec menu déroulant et version mobile sans JavaScript.',
      'Intégrer un formulaire de contact avec les validations natives HTML5.',
      'Travailler en équipe de 5 sur un dépôt GitLab commun.',
    ],
    personalContribution: [
      {
        title: 'Intégration HTML/CSS et mise en page commune',
        detail:
            "J'ai participé à la construction des pages et de la feuille de style partagée (navigation, sous-menus et adaptation mobile avec menu burger en CSS pur) sur le dépôt GitLab du groupe.",
      },
      {
        title: 'Coordination du dépôt et rendu statique',
        detail:
            "On a réparti les différentes pages (Accueil, IA, Travail, Débats et Contact) entre les 5 membres de l'équipe afin d'éviter les conflits et garder une navigation homogène.",
      },
    ],
    contributionShare: 'Travail à 5 avec Valentin Boubil, Tiphaine Greze, Nathan Delpuech et Alexandre Belin',
    technicalHighlights: [
      {
        title: 'Navigation responsive sans une ligne de JS',
        detail:
            "Le menu déroulant sur ordinateur et le menu burger sur mobile reposent uniquement sur des sélecteurs CSS :hover et des media queries, comme demandé pour ce projet de premier semestre.",
      },
    ],
    proofs: [
      {
        type: 'image',
        title: 'Page d’accueil du site SAÉ 1.06',
        caption:
            'Présentation des trois axes du dossier (histoire de l’IA, transformations des métiers et débats éthiques).',
        image: '/projects/sae-106.webp',
      },
      {
        type: 'metrics',
        title: 'Aperçu du rendu',
        caption: "Une version statique fidèle à l'original est consultable directement depuis le bouton Voir en ligne.",
        image: null,
        stats: [
          { value: '5', label: 'pages HTML liées' },
          { value: '5', label: 'étudiants dans le groupe' },
          { value: '6', label: 'feuilles CSS dédiées' },
          { value: '0', label: 'dépendance JavaScript' },
        ],
      },
    ],
    learnings: {
      technical: [
        'Découper un site multi-pages avec une feuille de style globale et des styles spécifiques par page.',
        'Mettre en place un formulaire HTML5 complet (types, pattern regex, required) et un menu mobile en CSS.',
      ],
      human: [
        'S’organiser à 5 sur un premier projet web et prendre de la perspective sur les enjeux de l’IA au travail.',
      ],
    },
    competenceRefs: [
      { comp: 'C2', acId: 'C2-N2-AC4', label: 'C2 · AC4 - Enjeux sociétaux de l’IA' },
      { comp: 'C1', acId: 'C1-N2-AC2', label: 'C1 · AC2 - Intégration & responsive CSS' },
      { comp: 'C6', acId: 'C6-N2-AC3', label: 'C6 · AC3 - Travail en équipe de 5' },
    ],
    links: {
      github: null,
      live: '/demos/sae-106/index.html',
      play: null,
      note: 'Version statique d’origine hébergée sur ce portfolio.',
    },
  },
  {
    slug: 'escape-1930',
    title: 'Escape 1930 - Enquête Ferdinand',
    subtitle: "Premier site vitrine en HTML et CSS réalisé en début de BUT 1 pour présenter un concept d'escape game dans les années 1930.",
    category: 'Académique',
    contextBadge: 'SAÉ 1.05 · BUT 1 S1',
    coverImage: '/projects/escape-1930.webp',
    period: 'Automne 2025',
    duration: 'Premier semestre',
    team: 'Projet de groupe BUT 1',
    client: 'IUT de Montpellier-Sète',
    stack: ['HTML5', 'CSS3', 'Flexbox'],
    featured: false,
    summary:
        "Petit site vitrine one-page réalisé pour présenter notre concept d'escape game « Qui a tué Monsieur Ferdinand ». C'est un de mes tout premiers rendus HTML/CSS à l'IUT, que je garde ici pour montrer le chemin parcouru depuis.",
    context:
        "En lien avec le recueil de besoins du premier semestre (SAÉ 1.05), il fallait imaginer un escape game complet et présenter le scénario, les pièces et les informations pratiques sur une page web statique claire.",
    objectives: [
      'Présenter le scénario policier de 1930 et les 4 salles du loft de façon lisible.',
      'Mettre en place un header collant avec navigation par ancres et sous-menu au survol.',
      'Alterner texte et visuels en deux colonnes grâce à Flexbox.',
    ],
    personalContribution: [
      {
        title: 'Structure HTML et mise en page Flexbox',
        detail:
            "J'ai assemblé la page unique avec son header sticky (et scroll-padding-top pour éviter que les ancres passent sous la barre), le sous-menu déroulant en CSS et l'alternance image/texte sur les quatre salles.",
      },
    ],
    contributionShare: 'Projet de premier semestre BUT 1',
    technicalHighlights: [
      {
        title: 'Un point de départ assumé',
        detail:
            "Avec du recul, on voit tout de suite la différence entre ce premier rendu statique et les projets de BUT 2. J'ai simplement optimisé les images en WebP et ajouté un media query mobile pour l'héberger proprement ici.",
      },
    ],
    proofs: [
      {
        type: 'image',
        title: 'Aperçu du site vitrine Escape 1930',
        caption:
            'Mise en scène de l’enquête de 1930 et navigation vers les quatre pièces de l’appartement.',
        image: '/projects/escape-1930.webp',
      },
      {
        type: 'metrics',
        title: 'En bref',
        caption: "Consultable en direct pour comparer ma base HTML/CSS de S1 avec mes réalisations actuelles.",
        image: null,
        stats: [
          { value: '1', label: 'page vitrine statique' },
          { value: '4', label: 'salles présentées' },
          { value: '1930', label: 'thème enquête & mystère' },
          { value: '100 %', label: 'HTML5 et CSS3 purs' },
        ],
      },
    ],
    learnings: {
      technical: [
        'Comprendre les bases du positionnement CSS (sticky, relative, absolute) et de Flexbox.',
        'Prendre en main la navigation par ancres fluides (scroll-behavior et scroll-padding-top).',
      ],
      human: [
        'Passer d’un concept d’escape game sur papier à une première vitrine présentable.',
      ],
    },
    competenceRefs: [
      { comp: 'C5', acId: 'C5-N2-AC2', label: 'C5 · AC2 - Recueil de besoins (SAÉ 1.05)' },
      { comp: 'C1', acId: 'C1-N2-AC2', label: 'C1 · AC2 - Intégration HTML/CSS' },
    ],
    links: {
      github: null,
      live: '/demos/escape-1930/index.html',
      play: null,
      note: 'Site vitrine statique du premier semestre consultable en direct.',
    },
  },
];

export const otherProjects = [
  {
    title: 'CV Studio',
    category: 'Outil web personnel',
    description:
        'Outil codé en React pour générer mes différents CV au format A4 depuis une seule base de données, puis les exporter en PDF directement depuis le navigateur.',
    stack: ['React', 'Tailwind CSS', 'CSS @page'],
    internalLink: '/cv',
    github: null,
  },
  {
    title: 'projet-renommage-photos',
    category: 'Script d’automatisation',
    description:
        'Script Python qui renomme et classe mes photos et vidéos (.jpg, .dng, .heic, .mov, .mp4) par lots de 500 fichiers en lisant leurs dates EXIF avec ExifTool.',
    stack: ['Python', 'ExifTool', 'tqdm'],
    internalLink: null,
    github: 'https://github.com/Matis-Chedru/projet-renommage-photos',
  },
  {
    title: 'SmartMedia-Organizer',
    category: 'Ébauche logicielle',
    description:
        "Début d'application desktop en Java 21 et JavaFX (architecture MVC) pensée pour trier et organiser une bibliothèque média en local.",
    stack: ['Java 21', 'JavaFX', 'Maven', 'MVC'],
    internalLink: null,
    github: 'https://github.com/Matis-Chedru/SmartMedia-Organizer',
  },
  {
    title: 'Projets pré-BUT (La Confiserie Payet & Chatière IoT)',
    category: 'BTS SIO & Bac STI2D',
    description:
        "Deux projets réalisés avant l'IUT : un site vitrine pour un commerçant (La Confiserie Payet) et un prototype de chatière connectée en Terminale avec Arduino, lecteur NFC, capteur infrarouge, caméra et appli Android.",
    stack: ['HTML/CSS/PHP', 'Arduino', 'NFC', 'Android'],
    internalLink: null,
    github: null,
  },
];

export function getProjectBySlug(slug) {
  return projectsData.find((p) => p.slug === slug) || null;
}