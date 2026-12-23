export const projectsData = [
  {
    slug: 'portfolio-auto-heberge',
    title: 'Portfolio auto-hébergé',
    subtitle: 'Site React / Express 5 / SQLite hébergé chez moi sur Raspberry Pi, derrière un tunnel Cloudflare, avec CI/CD et backups Drive.',
    category: 'Personnel',
    contextBadge: 'Projet personnel · En ligne',
    coverImage: '/photos/waves-cliff.webp',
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
      "Site codé sans template et hébergé sur mon Raspberry Pi à la maison. Le front React 19 tourne avec un back-end Node 20 / Express 5 et SQLite dans un seul conteneur Docker, exposé sur matis-chedru.fr via Cloudflare Tunnel, déployé automatiquement depuis GitHub et sauvegardé chaque nuit sur Google Drive.",
    context:
      "Je ne voulais ni d'un template générique ni d'un hébergement tout géré où tout est caché. L'idée était de monter mon propre site de A à Z sur un Raspberry Pi, de comprendre une vraie mise en prod (nom de domaine, reverse tunnel, conteneurisation, sécurité, sauvegardes) et de pouvoir ajouter mes photos depuis mon téléphone sans toucher au code.",
    objectives: [
      'Avoir une identité visuelle propre (mode sombre Nuit et mode clair Papier, vague 3D en fond, navigation rapide Ctrl+K).',
      'Gérer mes photos et mes messages de contact depuis une vraie base SQLite avec un espace admin protégé.',
      'Exposer le site en HTTPS sur matis-chedru.fr sans ouvrir aucun port sur ma box.',
      'Déployer sur push main et sauvegarder la base automatiquement hors du Pi.',
    ],
    personalContribution: [
      {
        title: 'Front-end React 19 & outils intégrés',
        detail:
          "Thèmes sombre/clair par variables CSS RGB, scène Three.js légère en fond (mise en pause quand l'onglet est caché), galerie photo avec lecture EXIF côté navigateur et upload multi-photos sur mobile, CV Studio A4 imprimable, recherche Ctrl+K et tableau de bord /admin.",
      },
      {
        title: "API Express 5, SQLite & traitement d'images",
        detail:
          "Un seul serveur Node 20 sert le build Vite et les routes API (/api/photos, /api/contact, /api/status, /api/admin/backup). Les photos uploadées passent par Multer puis Sharp (conversion WebP haute qualité, redimensionnement max 2800 px et suppression des coordonnées GPS EXIF). Auth admin par jeton HMAC, headers Helmet/CSP, rate-limiting par vraie IP client (cf-connecting-ip) et alertes contact sur Discord.",
      },
      {
        title: 'Docker, CI/CD self-hosted & Cloudflare Tunnel',
        detail:
          "Dockerfile multi-stage (node:20-slim), conteneur limité à 512 Mo de RAM et bindé uniquement sur 127.0.0.1:3000. Le trafic passe par un Cloudflare Tunnel vers matis-chedru.fr (HTTPS, HTTP/3, redirection www). À chaque push sur main, le runner GitHub Actions sur le Pi reconstruit l'image, vérifie /api/health et purge le vieux cache Docker.",
      },
      {
        title: 'Backups automatiques hors site',
        detail:
          "Les données vivent hors du dépôt dans /home/matis/portfolio-data. Un timer systemd lance chaque nuit à 3h un script qui fait un snapshot SQLite propre (.backup() en Python), l'envoie avec les uploads sur Google Drive via rclone (rétention 30 jours) et prévient sur Discord en cas de souci.",
      },
    ],
    contributionShare: '100 % solo (front-end, API, Docker, déploiement Pi & backups)',
    technicalHighlights: [
      {
        title: 'Un seul conteneur léger',
        detail:
          "Express sert le front compilé et l'API, avec SQLite embarqué (sql.js). Pas besoin de lancer un serveur de base séparé, ce qui garde la RAM du Pi très calme.",
      },
      {
        title: 'Zéro port ouvert sur la box',
        detail:
          'Cloudflare Tunnel établit une connexion sortante depuis le Pi. Le serveur écoute seulement sur localhost:3000 et reste invisible depuis internet en direct.',
      },
      {
        title: 'Données séparées du code',
        detail:
          "Au début, le dossier data dans le workspace du runner appartenait à root et cassait les déploiements suivants. Tout a été déplacé dans /home/matis/portfolio-data avec un .env dédié.",
      },
    ],
    proofs: [
      {
        type: 'architecture',
        title: 'Chaîne complète de production sur Raspberry Pi',
        caption:
          "Du navigateur jusqu'aux sauvegardes hors site sur Google Drive. Clique sur une brique pour voir le détail.",
        image: null,
        items: [
          {
            label: 'Navigateur (React 19)',
            detail: 'SPA Vite avec code splitting, Three.js, CV Studio A4, galerie EXIF et Ctrl+K',
            more: "Build découpé par chunks (bundle principal allégé), thèmes Nuit et Papier, lecture EXIF directement dans le navigateur et envoi multi-photos depuis téléphone.",
          },
          {
            label: 'Cloudflare Tunnel',
            detail: 'matis-chedru.fr en HTTPS / HTTP/3, redirection www, 0 port ouvert',
            more: "Le démon cloudflared sur le Pi ouvre un tunnel sortant vers Cloudflare. Le trafic arrive ensuite en local sur 127.0.0.1:3000 sans exposer la box internet.",
          },
          {
            label: 'Express 5 & Sécurité',
            detail: 'API REST, auth HMAC, Helmet/CSP, Multer, Sharp et rate-limiting',
            more: "Express lit la vraie IP visiteur via trust proxy et cf-connecting-ip. Sharp passe les uploads en WebP haute qualité tout en retirant les métadonnées GPS.",
          },
          {
            label: 'SQLite + Volume Pi',
            detail: 'Base sql.js persistée dans /home/matis/portfolio-data',
            more: "Les photos, les messages de contact et les fichiers uploadés sont stockés hors du dossier git du runner pour survivre aux redéploiements et éviter les soucis de droits.",
          },
          {
            label: 'GitHub Actions (Pi)',
            detail: 'Runner self-hosted : build, docker compose up, healthcheck et purge',
            more: "À chaque push sur main, le workflow charge le .env du Pi, reconstruit l'image, teste /api/health avant de valider et nettoie le vieux cache Docker (cap à 2 Go).",
          },
          {
            label: 'Backups Google Drive',
            detail: 'Snapshot Python sqlite3 .backup() + rclone + timer systemd à 3h',
            more: "Le script réalise une copie SQLite cohérente à chaud, synchronise les uploads vers Google Drive (rétention 30 jours) et envoie une alerte Discord si un backup échoue.",
          },
        ],
      },
      {
        type: 'code',
        title: 'Pipeline CI/CD (.github/workflows/deploy.yml)',
        caption:
          'Déploiement sur le runner self-hosted du Raspberry Pi avec healthcheck et nettoyage automatique du cache Docker.',
        image: null,
        language: 'yaml',
        snippet: `name: Deploy to Raspberry Pi
on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: self-hosted
    steps:
      - uses: actions/checkout@v4
      - name: Build and restart container
        run: |
          export PORTFOLIO_DATA_DIR="/home/matis/portfolio-data"
          export GIT_SHA="\${GITHUB_SHA::7}"
          set -a && . "$PORTFOLIO_DATA_DIR/.env" && set +a
          docker compose build
          docker compose up -d --remove-orphans
      - name: Verify health endpoint
        run: curl -sf http://127.0.0.1:3000/api/health
      - name: Clean unused Docker images and build cache
        run: |
          docker image prune -f
          docker builder prune --keep-storage 2GB -f`,
      },
      {
        type: 'metrics',
        title: 'Repères de production',
        caption:
          'Quelques chiffres concrets de la configuration qui tourne actuellement sur matis-chedru.fr.',
        image: null,
        stats: [
          { value: '512 Mo', label: 'limite RAM du conteneur' },
          { value: '0', label: 'port ouvert sur la box' },
          { value: '30 j', label: 'rétention backups Drive' },
          { value: 'RPi', label: 'runner CI/CD self-hosted' },
        ],
      },
    ],
    learnings: {
      technical: [
        'Monter une vraie chaîne de mise en prod sur un Raspberry Pi : Docker multi-stage, runner self-hosted, healthcheck et purge de cache (15 Go récupérés sur la carte SD).',
        'Sécuriser une API derrière Cloudflare : trust proxy, lecture de cf-connecting-ip pour le rate-limiting, HMAC, CSP Helmet et nettoyage des EXIF GPS avec Sharp.',
        'Mettre en place des backups SQLite propres sans corrompre la base à chaud (.backup()) puis les envoyer sur Drive via rclone et systemd.',
      ],
      human: [
        "Arrêter de pousser à l'aveugle sur main : travailler par branche, tester en local, puis déployer quand c'est validé.",
        "Simplifier quand un truc ne marche pas au lieu de s'acharner (j'ai testé 4 fonds 3D avant de garder le plus propre).",
      ],
    },
    competenceRefs: [],
    links: {
      github: 'https://github.com/Matis-Chedru/portfolio',
      live: 'https://matis-chedru.fr',
      play: null,
      note: null,
    },
  },
];

export const archivedProjects = [
  {
    slug: 'sae-alumni-prea',
    title: 'Plateforme Alumni - PREA',
    subtitle: 'Application web de gestion des anciens diplômés des 8 départements de l’IUT',
    category: 'Académique',
    contextBadge: 'SAÉ 3.A · BUT 2 S3',
    coverImage: '/projects/alumni-ea.png',
    period: 'Sept. - Déc. 2026',
    duration: '1 semestre (3 sprints Scrum)',
    team: 'Équipe de 6 étudiants',
    client: 'M. Vignal - PREA (IUT de Montpellier-Sète)',
    stack: ['PHP 8.4', 'PostgreSQL', 'Docker', 'Bulma 1.0', 'JS ES6', 'PL/pgSQL', 'GitLab'],
    featured: true,
    summary:
      "Application MVC PHP codée sans framework en équipe de 6 (Scrum). Elle centralise les anciens diplômés des 8 départements de l'IUT, gère les candidatures et les doublons, et diffuse les offres et événements dans le respect du RGPD.",
    context:
      "Commande réelle du Pôle Relations Entreprises et Alternance (PREA) de l'IUT de Montpellier-Sète. Avant ce projet, les suivis d'anciens étaient éparpillés dans plusieurs fichiers. Le but était de réunir les 8 départements sur une même plateforme avec des droits selon le rôle (visiteur, alumni, admin département, PREA, admin), conforme au RGPD et déployée sur le serveur webinfo de l'IUT.",
    objectives: [
      'Centraliser les anciens diplômés et leurs parcours, même quand ils ont fait plusieurs départements.',
      'Permettre de déposer une candidature spontanée et de la suivre via un token unique.',
      'Repérer et traiter manuellement les doublons (homonymes ou double diplôme).',
      'Gérer la publication et la consultation d’événements et d’offres (stage, alternance, emploi).',
      'Protéger l’application et les données (RBAC, anti brute-force, A2F, requêtes préparées PDO, RGPD).',
    ],
    personalContribution: [
      {
        title: 'Environnement Docker & déploiement webinfo',
        detail:
          "Mise en place du Dockerfile et du docker-compose.yml (Apache, PHP 8.4, pdo_pgsql, Mailpit pour tester les mails en local) et débogage du déploiement sur le serveur webinfo de l'IUT (chemins relatifs en sous-répertoire, droits sur var/cache, envoi de mails et A2F).",
      },
      {
        title: 'Sécurité & connexion',
        detail:
          "Création de l'interface de connexion et ajout d'un blocage progressif anti brute-force après plusieurs échecs.",
      },
      {
        title: 'Candidature spontanée & suivi',
        detail:
          "Formulaire public avec filtrage JS des diplômes par département et affichage conditionnel des parcours, suivi d'une page de confirmation et d'un suivi par token unique.",
      },
      {
        title: 'Doublons & parcours multi-départements',
        detail:
          "Création d'AlumniParcours et AlumniParcoursRepository (ON CONFLICT DO UPDATE). Détection des doublons entre comptes existants et candidatures en attente, comparateur dans une modale <dialog>, fusion de diplômes multi-départements (ex. INFO + GEA) ou création d'une fiche séparée pour les homonymes.",
      },
      {
        title: 'Charte graphique, tableau de bord & révision',
        detail:
          "Intégration de charte.css et des layouts, refonte du tableau de bord hub.php selon le rôle, et création de la vue de révision des candidatures (recherche, filtres, tri multi-colonnes, pagination, actions groupées).",
      },
      {
        title: 'Module Événements (UI) & Module Offres complet (UI + BD)',
        detail:
          "Affichage des événements en cartes avec CriteriaBar, modale de détail et suppression admin avec onglet dédié aux publications supprimées. Pour les Offres : formulaire de création avec autocomplete multi-départements, validation des dates (+60 jours par défaut), double confirmation et archivage logique en base, avec l'entité Offre, BuilderOffre et OffreRepository (surcharge de save() pour cibler_departement_offre).",
      },
      {
        title: 'Recette & tests BDD',
        detail:
          "Vérification et tests d'intégration des triggers PL/pgSQL et des clés étrangères PostgreSQL sur publications, evenements, offres et cibler_*.",
      },
    ],
    contributionShare: '~21-22 % du projet (dépôt GitLab en équipe de 6)',
    technicalHighlights: [
      {
        title: 'Architecture PHP 8.4 maison',
        detail:
          "MVC orienté objet sans framework : autoloader PSR-4, routage et RBAC par attributs PHP 8, conteneur d'injection de dépendances par réflexion, Repository transactionnel (JoinableRepository), Builder et DTO.",
      },
      {
        title: 'Base PostgreSQL avancée (SAE3_Q1C)',
        detail:
          "Héritage de tables (utilisateur -> alumni/admindep/prea/administrateur, publications -> offres/evenements), tables d'association (alumni_parcours, cibler_departement_*), vues SQL, contraintes CHECK, ON DELETE CASCADE et triggers PL/pgSQL.",
      },
      {
        title: 'Travail en Agile Scrum',
        detail:
          "3 sprints avec daily meetings, tableau Trello (User Stories, points d'effort, valeur client, burndown/burnup/vélocité), revues de sprint devant M. Vignal et workflow GitLab en branches feature/* + Merge Requests.",
      },
    ],
    proofs: [
      {
        type: 'image',
        title: 'Modèle Entité-Association (base PostgreSQL SAE3_Q1C)',
        caption:
          "Schéma relationnel du projet : héritage des comptes utilisateurs et des publications, table d'association alumni_parcours pour les doubles diplômes et ciblage par département.",
        image: '/projects/alumni-ea.png',
      },
      {
        type: 'architecture',
        title: 'Architecture MVC maison & pipeline sécurisé',
        caption:
          "Découpage en couches entre le routage, l'injection de dépendances, la logique métier et PostgreSQL. Cliquez sur une brique pour voir le détail technique.",
        image: null,
        items: [
          {
            label: 'Client (Navigateur)',
            detail: 'HTML5, charte.css, Bulma 1.0, JS ES6, modales <dialog>',
            more: "Layouts unifiés avec charte.css, filtrage dynamique des diplômes par département, autocomplete multi-départements pour la création d'offres et modales <dialog> natives pour comparer les doublons avant fusion.",
          },
          {
            label: 'Routeur & RBAC',
            detail: 'Attributs PHP 8 sur les contrôleurs + blocage anti brute-force',
            more: "Chaque méthode de contrôleur porte ses attributs de route et de rôle autorisé (visiteur, alumni, admin département, PREA, admin). La connexion applique un délai progressif en cas d'échecs répétés.",
            code: `#[Route('/offres/creer', methods: ['GET', 'POST'])]
#[RequireRole('prea', 'admindep', 'admin')]
public function createOffer(): Response`,
          },
          {
            label: 'DI Container',
            detail: 'Résolution automatique des dépendances par réflexion',
            more: "Conteneur léger basé sur ReflectionClass qui instancie les contrôleurs, services et repositories en chaîne sans framework externe.",
          },
          {
            label: 'Métier / DTO',
            detail: 'Entités (Offre, AlumniParcours), Builders, DTO de validation',
            more: "Validation stricte avant écriture : BuilderOffre impose une date d'expiration par défaut à +60 jours, contrôle les champs requis et construit des objets métier propres.",
          },
          {
            label: 'Repositories',
            detail: 'JoinableRepository transactionnel, PDO préparé, ON CONFLICT DO UPDATE',
            more: "OffreRepository surcharge save() dans une transaction pour synchroniser la table cible cibler_departement_offre. AlumniParcoursRepository évite les doublons de diplôme avec ON CONFLICT DO UPDATE.",
          },
          {
            label: 'PostgreSQL',
            detail: 'Héritage de tables, vues SQL, CHECK, triggers PL/pgSQL',
            more: "Héritage natif PostgreSQL (utilisateur -> alumni/admindep/prea/administrateur, publications -> offres/evenements), clés étrangères ON DELETE CASCADE, archivage logique et triggers PL/pgSQL vérifiés en recette.",
          },
        ],
      },
      {
        type: 'code',
        title: 'Fusion multi-départements (PostgreSQL)',
        caption:
          "Pour éviter d'écraser ou dupliquer un diplômé passé par deux départements, alumni_parcours utilise un upsert idempotent.",
        image: null,
        language: 'sql',
        snippet: `-- Principe utilisé dans AlumniParcoursRepository
INSERT INTO alumni_parcours (utilisateur_id, departement_id, diplome, promotion)
VALUES (:uid, :dept_id, :diplome, :promo)
ON CONFLICT (utilisateur_id, departement_id, diplome)
DO UPDATE SET
  promotion = EXCLUDED.promotion;`,
      },
      {
        type: 'metrics',
        title: 'Chiffres du projet Scrum',
        caption:
          "Environnement local identique pour tous sous Docker et points réguliers avec le commanditaire (PREA).",
        image: null,
        stats: [
          { value: '6', label: 'membres dans l’équipe Scrum' },
          { value: '3', label: 'sprints avec revues client' },
          { value: '8', label: 'départements IUT couverts' },
          { value: '~22%', label: 'contribution personnelle' },
        ],
      },
    ],
    learnings: {
      technical: [
        "Travailler dans une architecture PHP 8.4 maison (attributs, réflexion, injection de dépendances) sans s'appuyer sur un framework.",
        "Gérer des cas tordus en base de données : héritage PostgreSQL, transactions et triggers PL/pgSQL.",
        "Déboguer un déploiement sur le serveur mutualisé de l'IUT (webinfo), avec ses contraintes de sous-répertoire et de droits fichiers.",
      ],
      human: [
        "Écouter un vrai client (M. Vignal) et adapter ce qu'on livre après chaque revue de sprint.",
        "Travailler à 6 sur GitLab (branches feature/*, revues de Merge Requests, conflits à régler proprement).",
        "Savoir couper ce qui ne tient pas dans un sprint pour livrer une version qui tourne vraiment.",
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
    subtitle: 'Moteur de jeu de deck-building en Java 21 et client graphique JavaFX via WebSockets',
    category: 'Académique',
    contextBadge: 'SAÉ 2.01 · BUT 1 S2',
    period: 'Mars - Juin 2026',
    duration: '1 semestre (2 phases)',
    team: 'Binôme (avec Tiphaine Greze)',
    client: 'IUT de Montpellier-Sète',
    stack: ['Java 21', 'JavaFX 21', 'WebSockets (Tyrus)', 'Maven', 'JUnit 5', 'MVC'],
    featured: true,
    summary:
      "Implémentation des règles de Dominion et de son extension Seaside en deux temps : le moteur Java testé avec JUnit 5, puis l'interface JavaFX branchée par WebSockets.",
    context:
      "Gros projet de fin de BUT 1 pour passer des petits TPs à une vraie appli structurée. On a d'abord codé le moteur de jeu et les cartes spéciales (Duration, Reaction, Attack), puis on a ajouté une interface graphique JavaFX complètement séparée via WebSockets.",
    objectives: [
      'Structurer les mécaniques de deck-building avec des patterns adaptés (MVC, Observer, Façade).',
      'Ajouter les cartes de l’extension Seaside sans casser la boucle de jeu de base.',
      'Vérifier les règles et les cas limites avec des tests unitaires JUnit 5.',
      'Relier le moteur Java et le client JavaFX de façon asynchrone.',
    ],
    personalContribution: [
      {
        title: 'Contrôleur de partie & boucle de jeu',
        detail:
          "Gestion du déroulement des tours, des méthodes playTurn() et cleanup(), et de l'enchaînement des actions des joueurs.",
      },
      {
        title: 'Refactoring AttackCard',
        detail:
          "Regroupement de la logique commune des cartes d'attaque dans une classe abstraite AttackCard pour éviter de copier-coller le même code partout.",
      },
      {
        title: 'Cartes & tests JUnit 5',
        detail:
          "Codage de plusieurs cartes du jeu de base et de Seaside, puis écriture des tests dans CardsTestEtudiants pour vérifier leurs effets.",
      },
    ],
    contributionShare: 'Binôme à 50/50 (cartes Duration/Reaction et pioche asynchrone par Tiphaine)',
    technicalHighlights: [
      {
        title: 'Backend et Client bien séparés',
        detail:
          'Deux modules Maven distincts (dominion-backend et dominion-javafx) qui échangent en JSON par WebSockets Tyrus.',
      },
      {
        title: 'Architecture POO extensible',
        detail:
          'Hiérarchie de classes abstraites et polymorphisme pour isoler chaque catégorie de carte et son comportement.',
      },
    ],
    proofs: [
      {
        type: 'diff',
        title: 'Refactoring des cartes d’attaque (AttackCard)',
        caption:
          "Au début, chaque carte d'attaque recopiait la même boucle de vérification des défenses adverses (Douves, Phare). La factorisation dans une classe abstraite AttackCard a supprimé cette duplication.",
        image: null,
        language: 'java',
        beforeLabel: 'Avant : garde dupliquée dans chaque carte',
        afterLabel: 'Après : classe abstraite AttackCard',
        before: `// Dans Milice.java, Sorciere.java, Voleur.java...
@Override
public void play(Player p) {
    p.incrementMoney(2);
    for (Player other : p.getOtherPlayers()) {
        if (other.hasReactionCard("Douves") && other.revealMoat()) {
            continue;
        }
        if (other.isProtectedByLighthouse()) {
            continue;
        }
        other.discardDownTo(3);
    }
}`,
        after: `// Factorisé une seule fois dans AttackCard.java
public abstract class AttackCard extends ActionCard {
    @Override
    public final void play(Player p) {
        applySelfEffect(p);
        for (Player target : p.getOtherPlayers()) {
            if (!target.isProtectedFromAttack()) {
                applyAttackOn(target);
            }
        }
    }

    protected abstract void applySelfEffect(Player p);
    protected abstract void applyAttackOn(Player target);
}

// Milice.java ne garde que son effet propre
public class Milice extends AttackCard {
    @Override protected void applySelfEffect(Player p) { p.incrementMoney(2); }
    @Override protected void applyAttackOn(Player t) { t.discardDownTo(3); }
}`,
      },
      {
        type: 'architecture',
        title: 'Découpage Client / Serveur',
        caption:
          "Le client JavaFX ne touche jamais directement aux listes internes du moteur : tout passe par WebSockets.",
        image: null,
        items: [
          { label: 'dominion-backend', detail: 'Règles du jeu, cartes Seaside, états de partie, serveur Tyrus' },
          { label: 'Protocole WebSocket', detail: 'Échanges d’états et de commandes joueur en asynchrone' },
          { label: 'dominion-javafx', detail: 'Vues JavaFX (choix joueurs, plateau, zone de jeu) et Observer' },
          { label: 'Tests JUnit 5', detail: 'Tests automatisés des interactions entre cartes (CardsTestEtudiants)' },
        ],
      },
      {
        type: 'metrics',
        title: 'Repères sur le dépôt',
        caption:
          "Le dépôt GitHub public contient le diagramme UML squelette et des captures de l'interface JavaFX.",
        image: null,
        stats: [
          { value: '2', label: 'modules Maven distincts' },
          { value: '21', label: 'version Java & JavaFX' },
          { value: '97%', label: 'code Java dans le dépôt' },
          { value: 'JUnit 5', label: 'tests unitaires' },
        ],
      },
    ],
    learnings: {
      technical: [
        "Appliquer pour de vrai l'héritage, les classes abstraites et les design patterns (MVC, Observer, Façade) sur un projet conséquent.",
        "Voir concrètement à quoi servent les tests unitaires : sans eux, corriger une carte casse vite trois autres interactions.",
        "Prendre en main JavaFX et la communication asynchrone par WebSockets.",
      ],
      human: [
        "Découper les tâches proprement en binôme pour éviter de modifier les mêmes fichiers en même temps.",
        "Faire un refactoring propre (AttackCard) à deux quand le code commence à grossir.",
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
    subtitle: 'Jeu 2D de gestion horrifique réalisé en 30h lors de la Code Game Jam 2026',
    category: 'Hackathon',
    contextBadge: 'Code Game Jam 2026',
    period: 'Janv. 2026',
    duration: '30 heures non-stop',
    team: 'Équipe de 8 personnes',
    client: 'Édition Code Game Jam 2026',
    stack: ['Godot', 'GDScript', 'Git', 'Game Design'],
    featured: false,
    summary:
      "Jeu 2D de gestion et de survie à ambiance horrifique codé en 30 heures sous Godot avec une équipe de 8 personnes.",
    context:
      "30 heures pour imaginer, coder, sonoriser et livrer un jeu jouable sur un thème imposé. Avec la fatigue qui s'accumule sur le week-end, il faut se coordonner vite et accepter de couper ce qui ne rentre pas dans les temps.",
    objectives: [
      'Trouver une idée de jeu faisable en 30h autour du thème imposé.',
      'Se synchroniser entre développeurs, game designers et créateurs visuels/sonores.',
      'Rendre une version jouable qui ne plante pas avant la fin du chrono.',
    ],
    personalContribution: [
      {
        title: 'Gameplay sous Godot',
        detail:
          "Codage de plusieurs mécaniques de gestion et d'interactions en GDScript dans la boucle de jeu.",
      },
      {
        title: 'Déclencheurs audio',
        detail:
          "Branchement des sons sur les événements du jeu pour poser l'ambiance horrifique.",
      },
    ],
    contributionShare: 'Travail en équipe de 8 (code, intégration gameplay & audio)',
    technicalHighlights: [
      {
        title: 'Découpage rapide sous Godot',
        detail:
          "Séparation en scènes indépendantes et utilisation des signaux Godot pour avancer en parallèle sans se marcher dessus sur Git.",
      },
    ],
    proofs: [
      {
        type: 'code',
        title: 'Signaux Godot & déclencheurs audio (GDScript)',
        caption:
          "Pour travailler à 8 sans casser les scènes des autres, les événements de gameplay émettent des signaux consommés par le gestionnaire audio et l'interface.",
        image: null,
        language: 'gdscript',
        snippet: `# Extrait de logique événementielle sous Godot (GDScript)
extends Node

signal tension_updated(level: float)
signal incident_triggered(room_id: String, severity: int)

@onready var ambience_player: AudioStreamPlayer = $AmbiencePlayer
@onready var alert_sfx: AudioStreamPlayer2D = $AlertSfx

func _ready() -> void:
    incident_triggered.connect(_on_incident_triggered)

func _on_incident_triggered(room_id: String, severity: int) -> void:
    var target_pitch := clampf(1.0 + severity * 0.08, 1.0, 1.35)
    ambience_player.pitch_scale = target_pitch
    alert_sfx.play()
    tension_updated.emit(minf(1.0, severity / 5.0))`,
      },
      {
        type: 'metrics',
        title: 'Le format Game Jam',
        caption: 'Un week-end court où il faut trancher vite pour finir avec un jeu jouable.',
        image: null,
        stats: [
          { value: '30h', label: 'de développement non-stop' },
          { value: '8', label: 'coéquipiers' },
          { value: 'Godot', label: 'moteur 2D / GDScript' },
        ],
      },
    ],
    learnings: {
      technical: [
        'Organiser un projet Godot (scènes, signaux, audio) pour limiter les conflits Git à plusieurs.',
        'Ajuster le gameplay rapidement après chaque petit playtest.',
      ],
      human: [
        'Communiquer simplement avec des profils différents malgré le manque de sommeil.',
        "Savoir abandonner les idées secondaires pour livrer un jeu complet à l'heure.",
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
      note: 'Prototype livré à la clôture des 30h de la Code Game Jam 2026 (dépôt d’équipe privé).',
    },
  },
  {
    slug: 'village-numerique-resistant',
    title: 'Le Village Numérique Résistant',
    subtitle: 'Application web gamifiée conçue en une nuit lors de la Nuit de l’Info 2025',
    category: 'Hackathon',
    contextBadge: 'Nuit de l’Info 2025',
    period: 'Déc. 2025',
    duration: '1 nuit (~15 heures)',
    team: 'Équipe étudiante',
    client: 'Défi national Nuit de l’Info',
    stack: ['Next.js', 'React', 'Docker', 'UI/UX'],
    featured: false,
    summary:
      "Application web ludique codée en une nuit pour la Nuit de l'Info 2025 et déployée avec Docker.",
    context:
      "Défi national qui réunit des équipes étudiantes du coucher au lever du soleil sur un sujet imposé. Le but : livrer un site en ligne et utilisable avant le matin.",
    objectives: [
      'Décortiquer le sujet vite et répartir les tâches pour la nuit.',
      'Monter une interface claire avec un côté jeu.',
      'Conteneuriser et mettre en ligne avant la fin du temps imparti.',
    ],
    personalContribution: [
      {
        title: 'Front-end & intégration',
        detail:
          "Développement d'une partie de l'interface Next.js et intégration des composants interactifs.",
      },
      {
        title: 'Conteneurisation Docker',
        detail:
          "Mise en place de Docker pour pouvoir déployer proprement sans perdre une heure sur des soucis d'environnement.",
      },
    ],
    contributionShare: 'Travail d’équipe en sprint nocturne',
    technicalHighlights: [
      {
        title: 'Déploiement sous Docker',
        detail:
          "Passer par un conteneur a évité les mauvaises surprises au moment de mettre le site en ligne à 6h du matin.",
      },
    ],
    proofs: [
      {
        type: 'metrics',
        title: 'Cadre de la nuit',
        caption: 'Peu de temps pour hésiter : il faut livrer avant le lever du jour.',
        image: null,
        stats: [
          { value: '15h', label: 'de développement de nuit' },
          { value: 'Next.js', label: 'stack front-end' },
          { value: 'Docker', label: 'mise en ligne fiable' },
        ],
      },
    ],
    learnings: {
      technical: [
        "Première utilisation concrète de Next.js sur un vrai rendu.",
        "Déployer vite et proprement avec Docker sous la pression du chrono.",
      ],
      human: [
        'Découper le travail proprement quand chaque heure compte.',
        'Garder la tête froide et une bonne ambiance malgré la fatigue.',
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
    subtitle: 'Moteur de Blackjack console en Java, passé du procédural à la POO avec IA probabiliste',
    category: 'Académique',
    contextBadge: 'SAÉ 1.01 & 1.02 · BUT 1 S1',
    period: 'Oct. 2025 - Janv. 2026',
    duration: '1 semestre',
    team: 'Binôme (avec Tiphaine Greze)',
    client: 'IUT de Montpellier-Sète',
    stack: ['Java 17', 'POO', 'Probabilités', 'Simulation Monte-Carlo', 'CLI'],
    featured: false,
    summary:
      "Jeu de Blackjack complet en console (sabot de 1 à 8 jeux, règles casino). Le dépôt garde la version procédurale de départ à côté de la refonte POO, qui inclut une IA basée sur 100 000 simulations Monte-Carlo.",
    context:
      "Premier projet de dev et de maths en BUT 1. On a volontairement laissé l'ancien code procédural (src/legacy) à côté de la nouvelle version objet (src/oop) pour montrer la différence d'organisation entre le début et la fin du semestre.",
    objectives: [
      'Gérer un sabot de plusieurs paquets et les règles complètes (Hit, Stand, Double Down, Insurance, Surrender).',
      'Vérifier les saisies console pour que le programme ne plante pas sur une mauvaise entrée.',
      'Coder une IA qui calcule l’espérance de gain à partir de parties simulées.',
    ],
    personalContribution: [
      {
        title: 'Boucle de jeu, joueurs & mises',
        detail:
          "Classes BlackjackGame et Player, gestion des mises, calcul des gains/remboursements et contrôle des saisies console.",
      },
      {
        title: 'Intégration de l’IA',
        detail:
          "Branchement de la matrice d'espérance de gain (Monte-Carlo) dans le jeu interactif et le mode simulation.",
      },
    ],
    contributionShare: 'Binôme avec Tiphaine Greze (classes Card, Shoe, Hand, Dealer et matrices Monte-Carlo)',
    technicalHighlights: [
      {
        title: 'Avant / Après : Legacy -> POO',
        detail:
          'Passage de deux gros fichiers procéduraux (src/legacy/) à 10 classes métier séparées (src/oop/).',
      },
      {
        title: 'Simulation Monte-Carlo',
        detail:
          "Pré-calcul de 100 000 tours de croupier pour estimer l'espérance de gain de chaque coup possible.",
      },
    ],
    proofs: [
      {
        type: 'diff',
        title: 'Comparaison Avant / Après : src/legacy -> src/oop',
        caption:
          "En début de S1, toute la partie tenait dans des tableaux et des boucles imbriquées dans main. La refonte POO sépare clairement les responsabilités entre Shoe, Hand, Player, Dealer et IA.",
        image: null,
        language: 'java',
        beforeLabel: 'src/legacy/Blackjack.java (procédural)',
        afterLabel: 'src/oop/BlackjackGame.java (objet)',
        before: `// Tout mélangé dans main() avec des tableaux bruts
int[] deck = initDeck(6);
int deckIndex = 0;
int playerScore = drawCard(deck, deckIndex++) + drawCard(deck, deckIndex++);
int dealerScore = drawCard(deck, deckIndex++);

while (playerScore < 21) {
    System.out.print("Tirer (h) ou Rester (s) ? ");
    String choice = scanner.nextLine();
    if (choice.equals("h")) {
        playerScore += drawCard(deck, deckIndex++);
    } else {
        break;
    }
}`,
        after: `// Orchestration lisible par objets métier
public void playRound(Player player) {
    player.resetHand();
    dealer.resetHand();
    dealInitialCards(player);

    while (!player.getHand().isBust()) {
        Action choice = player.isBot()
            ? ai.bestAction(player.getHand(), dealer.getVisibleCard())
            : ui.askPlayerAction(player);

        if (choice == Action.STAND) break;
        applyAction(player, choice);
    }
    resolveBets(player);
}`,
      },
      {
        type: 'architecture',
        title: 'Refonte src/legacy -> src/oop',
        caption: 'La différence de structure entre le début et la fin du Semestre 1.',
        image: null,
        items: [
          { label: 'src/legacy/', detail: 'Blackjack.java & ExtendedBlackjack.java (première version procédurale)' },
          { label: 'Modèle cartes', detail: 'Card, CardSequence, Shoe (sabot 1 à 8 jeux), Hand' },
          { label: 'Acteurs & partie', detail: 'Player, Dealer, BlackjackGame, UserInterface, BlackjackMain' },
          { label: 'IA', detail: 'IA.java - choix du coup maximisant l’espérance (100k simulations)' },
        ],
      },
    ],
    learnings: {
      technical: [
        'Découper un programme Java en classes qui ont chacune un rôle précis, au lieu de tout empiler dans main.',
        'Appliquer un calcul de probabilités (espérance de gain) dans du vrai code.',
      ],
      human: [
        'Prendre de bonnes habitudes sur Git en binôme dès le premier semestre.',
      ],
    },
    competenceRefs: [
      { comp: 'C1', acId: 'C1-N2-AC3', label: 'C1 · AC3 - Transition legacy -> POO' },
      { comp: 'C2', acId: 'C2-N2-AC2', label: 'C2 · AC2 - Simulation Monte-Carlo' },
    ],
    links: {
      github: 'https://github.com/Matis-Chedru/blackjack-java-engine',
      live: null,
      play: null,
      note: null,
    },
  },
];

export const otherProjects = [
  {
    title: 'CV Studio',
    category: 'Outil web personnel',
    description:
      'Outil React que j’ai fait pour générer mes CV en A4 à partir des mêmes données et exporter en PDF proprement depuis le navigateur.',
    stack: ['React', 'Tailwind CSS', 'CSS @page'],
    internalLink: '/cv',
    github: null,
  },
  {
    title: 'projet-renommage-photos',
    category: 'Script d’automatisation',
    description:
      'Script Python qui renomme et trie mes photos/vidéos par lots de 500 fichiers (.jpg, .dng, .heic, .mov, .mp4) à partir des dates EXIF via ExifTool.',
    stack: ['Python', 'ExifTool', 'tqdm'],
    internalLink: null,
    github: 'https://github.com/Matis-Chedru/projet-renommage-photos',
  },
  {
    title: 'SmartMedia-Organizer',
    category: 'Ébauche logicielle',
    description:
      'Début d’application Java 21 / JavaFX en MVC pour trier et ranger une bibliothèque média locale.',
    stack: ['Java 21', 'JavaFX', 'Maven', 'MVC'],
    internalLink: null,
    github: 'https://github.com/Matis-Chedru/SmartMedia-Organizer',
  },
  {
    title: 'Projets pré-BUT (La Confiserie Payet & Chatière IoT)',
    category: 'BTS SIO & Bac STI2D',
    description:
      'Avant l’IUT : site vitrine réalisé pour un commerçant (La Confiserie Payet) et prototype de chatière connectée en Terminale (Arduino, NFC, capteur IR, caméra et appli Android).',
    stack: ['HTML/CSS/PHP', 'Arduino', 'NFC', 'Android'],
    internalLink: null,
    github: null,
  },
];

export function getProjectBySlug(slug) {
  return projectsData.find((p) => p.slug === slug) || null;
}
