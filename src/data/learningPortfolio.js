export const competenciesData = [
  // 3 compétences qui s'arrêtent au Niveau 2 en RACDV
  {
    code: 'C3',
    group: 'niveau2_racdv',
    shortTitle: 'Administrer',
    fullTitle: 'Administrer des systèmes informatiques communicants complexes',
    levelSubtitle: 'Niveau 2 - Déployer des services dans une architecture réseau',
    stopsAtLevel2: true,
    essentialComponents: [
      { code: 'CE3.01', text: 'en sécurisant le système d’information' },
      { code: 'CE3.02', text: 'en offrant une qualité de service optimale' },
      { code: 'CE3.03', text: 'en appliquant les normes en vigueur et les bonnes pratiques architecturales et de sécurité' },
      { code: 'CE3.04', text: 'en assurant la continuité d’activité' },
    ],
    criticalLearnings: [
      {
        id: 'C3-N2-AC1',
        code: 'AC 1',
        title: 'Concevoir et développer des applications communicantes',
        ceCodes: ['CE3.02', 'CE3.03'],
        reflection:
          "Sur Dominion Seaside (SAÉ 2.01), on a séparé le moteur de jeu Java et l'interface JavaFX en deux modules Maven qui échangent de façon asynchrone par WebSockets. Sur mon portfolio, un serveur Node et Express diffuse le site React tout en exposant les routes API pour la galerie photo, l'envoi depuis téléphone, le formulaire de contact et le statut du Raspberry Pi.",
        nextStep:
          "Documenter mes API REST avec OpenAPI et ajouter des tests d'intégration automatisés sur les échanges réseau en stage.",
        projectSlugs: ['dominion-seaside', 'portfolio-auto-heberge', 'sae-alumni-prea'],
        externalLinks: [
          { label: 'Dominion-Project (GitHub)', url: 'https://github.com/Matis-Chedru/Dominion-Project' },
          { label: 'Portfolio auto-hébergé (GitHub)', url: 'https://github.com/Matis-Chedru/portfolio' },
        ],
      },
      {
        id: 'C3-N2-AC2',
        code: 'AC 2',
        title: 'Utiliser des serveurs et des services réseaux virtualisés',
        ceCodes: ['CE3.02', 'CE3.03', 'CE3.04'],
        reflection:
          "Pour la SAÉ Alumni, j'ai monté la stack Docker (Apache, PHP 8.4, PostgreSQL et Mailpit pour tester les e-mails en local) afin que toute l'équipe travaille dans le même environnement, puis j'ai aidé à déboguer la mise en ligne sur le serveur de l'IUT. À la maison, j'héberge ce portfolio dans un conteneur Docker plafonné à 512 Mo sur mon Raspberry Pi, exposé en HTTPS via un tunnel Cloudflare, redéployé automatiquement depuis GitHub avec contrôle de santé et sauvegardé chaque nuit sur Google Drive. J'avais aussi conteneurisé notre rendu pendant la Nuit de l'Info 2025.",
        nextStep:
          "Mettre en place un monitoring externe avec alertes en cas de coupure, puis pratiquer l'orchestration avec Kubernetes sur un environnement de test.",
        projectSlugs: ['sae-alumni-prea', 'portfolio-auto-heberge', 'village-numerique-resistant'],
        externalLinks: [
          { label: 'Docker & CI/CD Raspberry Pi (GitHub)', url: 'https://github.com/Matis-Chedru/portfolio' },
        ],
      },
      {
        id: 'C3-N2-AC3',
        code: 'AC 3',
        title: 'Sécuriser les services et données d’un système',
        ceCodes: ['CE3.01', 'CE3.03'],
        reflection:
          "Sur la plateforme Alumni, j'ai codé un blocage progressif anti brute-force sur la connexion, utilisé le contrôle d'accès par rôles déclaré par attributs PHP 8 avec requêtes préparées PDO et échappement des sorties, et aidé à régler la double authentification sur le serveur de l'IUT. Sur ce portfolio, aucun port n'est ouvert sur ma box grâce au tunnel Cloudflare : le serveur tourne en local avec jeton signé HMAC, en-têtes de sécurité Helmet/CSP, limitation de requêtes basée sur la vraie IP du visiteur et suppression automatique des coordonnées GPS EXIF sur les photos envoyées.",
        nextStep:
          'Vérifier mes applications avec une grille OWASP complète et intégrer une analyse automatique des dépendances vulnérables dans la CI.',
        projectSlugs: ['sae-alumni-prea', 'portfolio-auto-heberge'],
      },
    ],
  },
  {
    code: 'C4',
    group: 'niveau2_racdv',
    shortTitle: 'Gérer',
    fullTitle: 'Gérer des données de l’information',
    levelSubtitle: 'Niveau 2 - Optimiser une base de données, interagir avec une application et mettre en œuvre la sécurité',
    stopsAtLevel2: true,
    essentialComponents: [
      { code: 'CE4.01', text: 'en respectant les réglementations sur le respect de la vie privée et la protection des données personnelles' },
      { code: 'CE4.02', text: 'en respectant les enjeux économiques, sociétaux et écologiques de l’utilisation du stockage de données (data centers, cloud, etc.)' },
      { code: 'CE4.03', text: 'en s’appuyant sur des bases mathématiques' },
      { code: 'CE4.04', text: 'en assurant la cohérence et la qualité' },
    ],
    criticalLearnings: [
      {
        id: 'C4-N2-AC1',
        code: 'AC 1',
        title: 'Optimiser les modèles de données de l’entreprise',
        ceCodes: ['CE4.03', 'CE4.04'],
        reflection:
          "Sur la plateforme Alumni, la base PostgreSQL utilise l'héritage de tables pour factoriser les champs communs entre les rôles utilisateurs et entre les types de publications. J'ai géré la fusion des anciens diplômés passés par plusieurs départements avec ON CONFLICT DO UPDATE pour éviter les doublons, et vérifié en recette les triggers PL/pgSQL et les clés étrangères. Sur ce portfolio, j'ai choisi SQLite embarqué pour éviter de faire tourner un moteur de base séparé sur Raspberry Pi, avec une copie propre à chaud vers Google Drive chaque nuit.",
        nextStep:
          'Lire des plans d’exécution SQL (EXPLAIN ANALYZE) et choisir des index adaptés sur des volumes de données plus importants.',
        projectSlugs: ['sae-alumni-prea', 'portfolio-auto-heberge'],
      },
      {
        id: 'C4-N2-AC2',
        code: 'AC 2',
        title: 'Assurer la confidentialité des données (intégrité et sécurité)',
        ceCodes: ['CE4.01', 'CE4.04'],
        reflection:
          "Comme la plateforme Alumni traite des données personnelles d'anciens étudiants, le respect du RGPD a guidé nos choix : vues séparées selon le rôle connecté, suivi d'une candidature par lien unique sans créer de compte, archivage logique des offres et contrôle strict des clés étrangères côté PostgreSQL. Sur mon portfolio, chaque photo envoyée est nettoyée de ses coordonnées GPS EXIF avant d'être enregistrée, et les messages du formulaire de contact restent privés derrière un accès signé.",
        nextStep:
          'Prévoir dès la conception des durées de conservation et des scripts de purge ou d’anonymisation automatique.',
        projectSlugs: ['sae-alumni-prea', 'portfolio-auto-heberge'],
      },
      {
        id: 'C4-N2-AC3',
        code: 'AC 3',
        title: 'Organiser la restitution de données à travers la programmation et la visualisation',
        ceCodes: ['CE4.04'],
        reflection:
          "J'ai développé la page qui permet d'examiner les candidatures Alumni avec recherche, filtres, tri sur plusieurs colonnes, pagination et actions groupées, ainsi que les vues filtrables des événements et des offres. En première année (SAÉ 2.04), j'avais aussi écrit des vues SQL statistiques sous Oracle à partir de plusieurs jointures.",
        nextStep:
          'Construire de petits tableaux de bord graphiques quand des chiffres parlent plus vite en courbe qu’en tableau.',
        projectSlugs: ['sae-alumni-prea'],
      },
      {
        id: 'C4-N2-AC4',
        code: 'AC 4',
        title: 'Manipuler des données hétérogènes',
        ceCodes: ['CE4.02', 'CE4.04'],
        reflection:
          "Je manipule régulièrement plusieurs formats différents : métadonnées EXIF, photos RAW/HEIC et vidéos classées en Python (projet-renommage-photos), conversion WebP avec Sharp et stockage SQLite sur mon portfolio, échanges JSON sur les WebSockets de Dominion et imports CSV vers Oracle en SAÉ 2.04. En revanche, je n'ai pas encore monté de vrai projet complet autour d'une base NoSQL comme MongoDB.",
        nextStep:
          'Utiliser MongoDB ou croiser plusieurs sources externes (API REST et fichiers) sur un projet au S4 ou en stage.',
        projectSlugs: ['portfolio-auto-heberge', 'dominion-seaside'],
        externalLinks: [
          { label: 'projet-renommage-photos (GitHub)', url: 'https://github.com/Matis-Chedru/projet-renommage-photos' },
        ],
      },
    ],
  },
  {
    code: 'C5',
    group: 'niveau2_racdv',
    shortTitle: 'Conduire',
    fullTitle: 'Conduire un projet',
    levelSubtitle: 'Niveau 2 - Appliquer une démarche de suivi de projet en fonction des besoins métiers des clients et des utilisateurs',
    stopsAtLevel2: true,
    essentialComponents: [
      { code: 'CE5.01', text: 'en communiquant efficacement avec les différents acteurs d’un projet' },
      { code: 'CE5.02', text: 'en respectant les règles juridiques et les normes en vigueur' },
      { code: 'CE5.03', text: 'en sensibilisant à une gestion éthique, responsable, durable et interculturelle' },
      { code: 'CE5.04', text: 'en adoptant une démarche proactive, créative et critique' },
    ],
    criticalLearnings: [
      {
        id: 'C5-N2-AC1',
        code: 'AC 1',
        title: 'Identifier les processus présents dans une organisation en vue d’améliorer les systèmes d’information',
        ceCodes: ['CE5.01', 'CE5.04'],
        reflection:
          "Travailler pour le PREA sur la SAÉ Alumni m'a montré à quel point un outil d'anciens diplômés implique des acteurs différents : les 8 départements de l'IUT, le PREA, les administrateurs et les diplômés eux-mêmes. Il a fallu bien comprendre tout le circuit (dépôt de demande, repérage d'un doublon, validation, puis diffusion d'offres et d'événements) avant de coder les écrans.",
        nextStep:
          'Poser ces circuits sur un schéma BPMN ou de séquence dès le début du projet pour valider les cas limites plus tôt.',
        projectSlugs: ['sae-alumni-prea'],
      },
      {
        id: 'C5-N2-AC2',
        code: 'AC 2',
        title: 'Formaliser les besoins du client et de l’utilisateur',
        ceCodes: ['CE5.01', 'CE5.02'],
        reflection:
          "Après un site vitrine réalisé pour un commerçant en BTS (La Confiserie Payet) et un recueil de besoins par interview en BUT 1 (SAÉ 1.05), la SAÉ Alumni nous a confrontés à un vrai commanditaire. Les échanges avec M. Vignal nous ont permis de clarifier des règles métier précises, comme la différence entre un homonyme et un ancien passé par deux départements.",
        nextStep:
          'Rédiger des critères d’acceptation plus précis sur chaque User Story pour éviter les retours de dernière minute en revue de sprint.',
        projectSlugs: ['sae-alumni-prea', 'escape-1930'],
      },
      {
        id: 'C5-N2-AC3',
        code: 'AC 3',
        title: 'Identifier les critères de faisabilité d’un projet informatique',
        ceCodes: ['CE5.03', 'CE5.04'],
        reflection:
          "En SAÉ Alumni, estimer nos tâches en points d'effort et en valeur client sur Trello nous a aidés à trier ce qui tenait réellement dans nos 4 sprints. Les formats courts comme la Code Game Jam (30h) et la Nuit de l'Info (15h) confirment la même règle : mieux vaut couper des options secondaires tôt pour livrer une version qui tourne vraiment.",
        nextStep:
          'Prévoir une marge réaliste dans les estimations pour la partie déploiement serveur et les imprévus techniques.',
        projectSlugs: ['sae-alumni-prea', 'party-on-the-deathfloor', 'village-numerique-resistant'],
      },
      {
        id: 'C5-N2-AC4',
        code: 'AC 4',
        title: 'Définir et mettre en œuvre une démarche de suivi de projet',
        ceCodes: ['CE5.01', 'CE5.04'],
        reflection:
          "Après les plannings GANTT et PERT de BUT 1 (SAÉ 2.05), la SAÉ Alumni nous a fait pratiquer Scrum sur 4 sprints : points quotidiens, tableau Trello suivi par vélocité et burndown, rétrospectives et démonstrations régulières devant le client. Côté code, chaque fonctionnalité passait par une branche dédiée et une Merge Request relue sur GitLab.",
        nextStep:
          'Tenir une fois le rôle de Scrum Master pour mieux voir la coordination globale sur l’ensemble d’une équipe.',
        projectSlugs: ['sae-alumni-prea', 'village-numerique-resistant'],
      },
    ],
  },

  // 3 compétences majeures RACDV (continuent au Niveau 3 en BUT 3)
  {
    code: 'C1',
    group: 'majeures_racdv',
    shortTitle: 'Réaliser',
    fullTitle: 'Réaliser un développement d’application',
    levelSubtitle: 'Niveau 2 - Partir des exigences et aller jusqu’à une application complète',
    stopsAtLevel2: false,
    essentialComponents: [
      { code: 'CE1.01', text: 'en respectant les besoins décrits par le client' },
      { code: 'CE1.03', text: 'en appliquant les principes algorithmiques' },
      { code: 'CE1.04', text: 'en veillant à la qualité du code et à sa documentation' },
      { code: 'CE1.06', text: 'en choisissant les ressources techniques appropriées' },
    ],
    criticalLearnings: [
      {
        id: 'C1-N2-AC1',
        code: 'AC 1',
        title: 'Élaborer et implémenter les spécifications fonctionnelles et non fonctionnelles à partir des exigences',
        ceCodes: ['CE1.01', 'CE1.06'],
        reflection:
          "Sur la SAÉ Alumni (candidatures, gestion des doublons, revue des demandes, événements et module Offres complet) comme sur le moteur Dominion Seaside en Java 21, je sais partir d'un besoin exprimé et développer la fonctionnalité de bout en bout, de la base de données jusqu'à l'interface, en intégrant les droits d'accès et les cas d'erreur.",
        nextStep:
          'Prendre en main Spring Boot sur un projet back-end Java pour préparer le Niveau 3 et le travail en entreprise.',
        projectSlugs: ['sae-alumni-prea', 'dominion-seaside'],
      },
      {
        id: 'C1-N2-AC2',
        code: 'AC 2',
        title: 'Appliquer des principes d’accessibilité et d’ergonomie',
        ceCodes: ['CE1.01', 'CE1.04'],
        reflection:
          "J'y fais beaucoup plus attention qu'en première année. Sur ce portfolio, j'ai travaillé les contrastes entre le mode sombre et le mode clair, ajouté une navigation rapide au clavier (Ctrl+K), adapté l'interface sur mobile et mis en pause l'animation 3D quand l'utilisateur préfère réduire les mouvements. Sur la SAÉ Alumni, j'ai suivi la charte graphique de l'IUT et utilisé des fenêtres natives <dialog> pour les comparaisons et confirmations.",
        nextStep:
          'Vérifier systématiquement mes pages avec Lighthouse et au clavier seul avant chaque mise en ligne.',
        projectSlugs: ['portfolio-auto-heberge', 'sae-alumni-prea'],
      },
      {
        id: 'C1-N2-AC3',
        code: 'AC 3',
        title: 'Adopter de bonnes pratiques de conception et de programmation',
        ceCodes: ['CE1.04', 'CE1.06'],
        reflection:
          "Sur le dépôt Blackjack, on a gardé l'ancienne version procédurale (src/legacy) à côté de la refonte orientée objet (src/oop) pour montrer la différence de lisibilité. Sur Dominion, j'ai factorisé le comportement commun des cartes d'attaque dans une classe abstraite pour arrêter de dupliquer du code. Sur Alumni, j'ai travaillé dans une architecture MVC maison en PHP 8.4 découpée en contrôleurs, objets métier et repositories.",
        nextStep:
          'Passer progressivement à TypeScript sur mes projets React et soigner davantage la documentation technique.',
        projectSlugs: ['dominion-seaside', 'blackjack-java-engine', 'sae-alumni-prea'],
        externalLinks: [
          { label: 'blackjack-java-engine (GitHub)', url: 'https://github.com/Matis-Chedru/blackjack-java-engine' },
          { label: 'Dominion-Project (GitHub)', url: 'https://github.com/Matis-Chedru/Dominion-Project' },
        ],
      },
      {
        id: 'C1-N2-AC4',
        code: 'AC 4',
        title: 'Vérifier et valider la qualité de l’application par les tests',
        ceCodes: ['CE1.03', 'CE1.04'],
        reflection:
          "J'ai écrit des tests unitaires JUnit 5 sur Dominion pour éviter de casser des interactions entre cartes au fil des ajouts, et testé les triggers PostgreSQL lors de la recette de la SAÉ Alumni. Côté web (React et PHP), je vérifie encore trop souvent à la main : c'est un point sur lequel je dois prendre de meilleurs réflexes.",
        nextStep:
          'Ajouter des tests automatisés (PHPUnit, Vitest ou Playwright) lancés directement dans GitHub Actions avant déploiement.',
        projectSlugs: ['dominion-seaside', 'sae-alumni-prea'],
        externalLinks: [
          { label: 'Dominion-Project (GitHub)', url: 'https://github.com/Matis-Chedru/Dominion-Project' },
        ],
      },
    ],
  },
  {
    code: 'C2',
    group: 'majeures_racdv',
    shortTitle: 'Optimiser',
    fullTitle: 'Optimiser des applications',
    levelSubtitle: 'Niveau 2 - Sélectionner les algorithmes adéquats pour répondre à un problème donné',
    stopsAtLevel2: false,
    essentialComponents: [
      { code: 'CE2.01', text: 'en formalisant et modélisant des situations complexes' },
      { code: 'CE2.02', text: 'en recensant les algorithmes et les structures de données usuels' },
      { code: 'CE2.03', text: 'en s’appuyant sur des schémas de raisonnement' },
      { code: 'CE2.04', text: 'en justifiant les choix et validant les résultats' },
    ],
    criticalLearnings: [
      {
        id: 'C2-N2-AC1',
        code: 'AC 1',
        title: 'Choisir des structures de données complexes adaptées au problème',
        ceCodes: ['CE2.01', 'CE2.02'],
        reflection:
          "Sur Dominion Seaside, gérer les différentes piles de cartes (pioche, défausse, main, cartes à effet différé) demandait de choisir les bonnes structures dès le départ pour ne pas rendre la boucle de jeu illisible. Entre Blackjack et les graphes en SAÉ 2.02, j'ai aussi appris à mieux représenter l'état d'un problème en mémoire.",
        nextStep:
          'Prendre l’habitude de justifier la complexité en temps et en mémoire de mes choix de structures.',
        projectSlugs: ['dominion-seaside', 'blackjack-java-engine'],
      },
      {
        id: 'C2-N2-AC2',
        code: 'AC 2',
        title: 'Utiliser des techniques algorithmiques adaptées pour des problèmes complexes',
        ceCodes: ['CE2.02', 'CE2.03', 'CE2.04'],
        reflection:
          "La théorie pure reste ce qui me demande le plus d'efforts, mais j'avance bien dès qu'un algorithme répond à un cas concret : 100 000 simulations Monte-Carlo pour l'IA du Blackjack, calcul de distance GPS par formule de Haversine sur mon jeu IUT Guessr, ou parcours de graphes (Kosaraju, Dijkstra) en SAÉ 2.02.",
        nextStep:
          'Continuer à consolider mes bases en algorithmique et structures avancées en BUT 2 et 3.',
        projectSlugs: ['blackjack-java-engine'],
        externalLinks: [
          { label: 'IA Monte-Carlo - blackjack-java-engine', url: 'https://github.com/Matis-Chedru/blackjack-java-engine' },
        ],
      },
      {
        id: 'C2-N2-AC3',
        code: 'AC 3',
        title: 'Comprendre les enjeux et moyens de sécurisation des données et du code',
        ceCodes: ['CE2.01', 'CE2.04'],
        reflection:
          "J'ai mis ces notions en pratique sur la SAÉ Alumni (protection anti brute-force, requêtes préparées PDO contre les injections SQL, échappement XSS, contrôle des rôles et liens de suivi par token unique) puis sur ce portfolio (requêtes SQLite paramétrées, authentification HMAC, limitation de requêtes par IP réelle derrière Cloudflare et en-têtes CSP).",
        nextStep:
          'Ajouter un outil d’analyse statique dans mes dépôts pour repérer les erreurs de sécurité dès le développement.',
        projectSlugs: ['sae-alumni-prea', 'portfolio-auto-heberge'],
      },
      {
        id: 'C2-N2-AC4',
        code: 'AC 4',
        title: 'Évaluer l’impact environnemental et sociétal des solutions proposées',
        ceCodes: ['CE2.03', 'CE2.04'],
        reflection:
          "J'essaie déjà de garder mes sites légers : découpage du build React pour ne charger Three.js et le générateur de CV qu'au besoin, conversion des photos en WebP avec Sharp, pause de l'animation 3D quand l'onglet n'est pas actif, et hébergement dans un seul conteneur plafonné à 512 Mo sur un Raspberry Pi basse consommation. En BUT 1 (SAÉ 1.06), j'avais aussi mené une analyse PESTEL sur l'impact de l'IA. Il me manque encore de vraies mesures chiffrées de bout en bout.",
        nextStep:
          'Passer mes pages dans EcoIndex et Lighthouse pour mesurer concrètement leur poids et leur empreinte.',
        projectSlugs: ['portfolio-auto-heberge', 'sae-106-ia-travail'],
      },
    ],
  },
  {
    code: 'C6',
    group: 'majeures_racdv',
    shortTitle: 'Collaborer',
    fullTitle: 'Collaborer au sein d’une équipe informatique',
    levelSubtitle: 'Niveau 2 - Situer son rôle et ses missions au sein d’une équipe informatique',
    stopsAtLevel2: false,
    essentialComponents: [
      { code: 'CE6.01', text: 'en inscrivant sa démarche au sein d’une équipe pluridisciplinaire' },
      { code: 'CE6.02', text: 'en accompagnant la mise en œuvre des évolutions informatiques' },
      { code: 'CE6.03', text: 'en veillant au respect des contraintes juridiques' },
      { code: 'CE6.04', text: 'en développant une communication efficace et collaborative' },
    ],
    criticalLearnings: [
      {
        id: 'C6-N2-AC1',
        code: 'AC 1',
        title: 'Comprendre la diversité, la structure et la dimension de l’informatique dans une organisation (ESN, DSI, …)',
        ceCodes: ['CE6.01', 'CE6.03'],
        reflection:
          "Ma vision vient encore surtout de la formation, même si la SAÉ Alumni m'a permis d'échanger avec un vrai service métier (le PREA). Je n'ai pas encore fait de stage en entreprise informatique : c'est justement ce que je recherche pour la période avril à juillet 2027.",
        nextStep:
          'Découvrir de l’intérieur le fonctionnement d’une équipe en ESN, studio ou service interne pendant mon stage de S4.',
        projectSlugs: ['sae-alumni-prea'],
      },
      {
        id: 'C6-N2-AC2',
        code: 'AC 2',
        title: 'Appliquer une démarche pour intégrer une équipe informatique au sein d’une organisation',
        ceCodes: ['CE6.01', 'CE6.02'],
        reflection:
          "Sur la SAÉ Alumni à 6 sur GitLab (conventions de branches, Merge Requests, revues de code) comme pendant la Nuit de l'Info, je commence toujours par lire l'existant et m'aligner sur les règles du groupe avant de pousser mes premiers commits.",
        nextStep:
          'Apprendre à prendre mes marques vite sur une base de code existante plus grande en entreprise.',
        projectSlugs: ['sae-alumni-prea', 'village-numerique-resistant'],
      },
      {
        id: 'C6-N2-AC3',
        code: 'AC 3',
        title: 'Mobiliser les compétences interpersonnelles pour intégrer une équipe informatique',
        ceCodes: ['CE6.01', 'CE6.04'],
        reflection:
          "Entre mes binômes en Java (Blackjack et Dominion), l'équipe de 6 sur la SAÉ Alumni, la Code Game Jam (8 personnes avec des profils code, graphisme et son) et un projet de jeu indé mené sur le côté avec d'autres devs et graphistes, j'aime travailler en équipe, régler les blocages calmement et faire avancer le projet ensemble.",
        nextStep:
          'Continuer à mieux documenter mes choix techniques pour que le reste de l’équipe puisse reprendre mon code sans friction.',
        projectSlugs: ['sae-alumni-prea', 'party-on-the-deathfloor', 'dominion-seaside'],
      },
      {
        id: 'C6-N2-AC4',
        code: 'AC 4',
        title: 'Rendre compte de son activité professionnelle',
        ceCodes: ['CE6.02', 'CE6.04'],
        reflection:
          "Entre les points quotidiens, les démonstrations de sprint devant M. Vignal (SAÉ Alumni), les README de mes dépôts GitHub (Dominion et Blackjack) et ce portfolio, j'essaie toujours de présenter clairement ce que j'ai fait, sans gonfler mon rôle ni masquer ce qui m'a posé problème.",
        nextStep:
          'Faire des points d’avancement encore plus synthétiques en conditions réelles pendant mon stage.',
        projectSlugs: ['sae-alumni-prea', 'dominion-seaside'],
        externalLinks: [
          { label: 'Dominion-Project (GitHub)', url: 'https://github.com/Matis-Chedru/Dominion-Project' },
          { label: 'blackjack-java-engine (GitHub)', url: 'https://github.com/Matis-Chedru/blackjack-java-engine' },
        ],
      },
    ],
  },
];

export function getCompetencyByCode(code) {
  return competenciesData.find((c) => c.code === code) || competenciesData[0];
}
