export const levelMeta = {
  maitrise: {
    label: 'Maîtrisé',
    short: 'Maîtrisé',
    tone: 'green',
  },
  acquis: {
    label: 'Acquis',
    short: 'Acquis',
    tone: 'greenSoft',
  },
  en_cours: {
    label: "En cours d'acquisition",
    short: 'En cours',
    tone: 'pink',
  },
};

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
        level: 'acquis',
        ceCodes: ['CE3.02', 'CE3.03'],
        reflection:
          "Sur Dominion Seaside (SAÉ 2.01), on a séparé le moteur Java et l'interface JavaFX dans deux modules Maven qui discutent par WebSockets (Tyrus). Sur mon portfolio, j'ai aussi monté une API REST complète sous Node 20 et Express 5 qui échange en JSON et multipart (Multer) avec le front-end React pour la galerie photo, les messages de contact et le statut serveur.",
        nextStep:
          'Documenter mes API REST avec OpenAPI / Swagger et ajouter des tests d’intégration réseau automatisés en stage.',
        projectSlugs: ['dominion-seaside', 'portfolio-auto-heberge', 'sae-alumni-prea'],
        externalLinks: [
          { label: 'Dominion-Project (GitHub)', url: 'https://github.com/Matis-Chedru/Dominion-Project' },
          { label: 'Portfolio API Express (GitHub)', url: 'https://github.com/Matis-Chedru/portfolio' },
        ],
      },
      {
        id: 'C3-N2-AC2',
        code: 'AC 2',
        title: 'Utiliser des serveurs et des services réseaux virtualisés',
        level: 'maitrise',
        ceCodes: ['CE3.02', 'CE3.03', 'CE3.04'],
        reflection:
          "C'est un point que je pratique en cours et chez moi. Pour la SAÉ 3.A Alumni, j'ai monté la stack Docker (Apache, PHP 8.4, pdo_pgsql, Mailpit) et réglé les problèmes de déploiement sur le serveur webinfo de l'IUT. À côté, j'héberge ce portfolio dans un conteneur Docker Node 20 / Express 5 avec volume SQLite (sql.js) et uploads Multer sur mon Raspberry Pi, mis à jour automatiquement par un runner GitHub Actions self-hosted. J'avais aussi utilisé Docker pendant la Nuit de l'Info 2025.",
        nextStep:
          'Ajouter un peu plus de suivi sur mon Raspberry Pi : centralisation des logs, healthchecks Docker et rotation automatique des sauvegardes SQLite.',
        projectSlugs: ['sae-alumni-prea', 'portfolio-auto-heberge', 'village-numerique-resistant'],
        externalLinks: [
          { label: 'Dockerfile & CI/CD Raspberry Pi', url: 'https://github.com/Matis-Chedru/portfolio' },
        ],
      },
      {
        id: 'C3-N2-AC3',
        code: 'AC 3',
        title: 'Sécuriser les services et données d’un système',
        level: 'acquis',
        ceCodes: ['CE3.01', 'CE3.03'],
        reflection:
          "Sur la SAÉ 3.A Alumni, j'ai codé un blocage progressif anti brute-force sur la connexion, utilisé le système RBAC par attributs PHP 8 avec requêtes préparées PDO et échappement XSS, et aidé à déboguer l'A2F et les droits fichiers sur webinfo. Sur l'API Express 5 de ce portfolio, j'ai ajouté une authentification par jeton signé HMAC, un rate-limiting sur la connexion et le contact, ainsi qu'un filtrage strict des fichiers uploadés via Multer.",
        nextStep:
          'Aller plus loin que les réflexes de base : tester mes applis selon la checklist OWASP, configurer des en-têtes CSP stricts et automatiser la rotation des secrets.',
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
        level: 'maitrise',
        ceCodes: ['CE4.03', 'CE4.04'],
        reflection:
          "La base PostgreSQL de la plateforme Alumni repose sur l'héritage de tables (utilisateur -> alumni/admindep/prea/administrateur, publications -> offres/evenements), des tables d'association (alumni_parcours, cibler_departement_*) et des contraintes CHECK / ON DELETE CASCADE. J'ai écrit AlumniParcoursRepository avec ON CONFLICT DO UPDATE pour fusionner proprement les anciens étudiants passés par plusieurs départements, et j'ai vérifié les triggers PL/pgSQL. Sur mon portfolio, j'ai choisi SQLite (sql.js) pour garder un stockage relationnel léger, rapide et sauvegardable en un clic sur Raspberry Pi.",
        nextStep:
          'Apprendre à lire les plans d’exécution SQL (EXPLAIN ANALYZE) et choisir les bons index sur de grosses tables.',
        projectSlugs: ['sae-alumni-prea', 'portfolio-auto-heberge'],
      },
      {
        id: 'C4-N2-AC2',
        code: 'AC 2',
        title: 'Assurer la confidentialité des données (intégrité et sécurité)',
        level: 'acquis',
        ceCodes: ['CE4.01', 'CE4.04'],
        reflection:
          "Comme la plateforme Alumni manipule des données personnelles d'anciens étudiants, le RGPD était incontournable. On a cloisonné les vues par rôle, utilisé des tokens uniques pour suivre une candidature sans compte, opté pour l'archivage logique sur les offres et vérifié toutes les clés étrangères côté PostgreSQL. Sur le portfolio, la boîte de réception SQLite et le téléchargement de sauvegarde sont protégés par jeton HMAC côté serveur.",
        nextStep:
          'Prendre l’habitude de prévoir dès le début la durée de conservation et l’anonymisation automatique des données en base.',
        projectSlugs: ['sae-alumni-prea', 'portfolio-auto-heberge'],
      },
      {
        id: 'C4-N2-AC3',
        code: 'AC 3',
        title: 'Organiser la restitution de données à travers la programmation et la visualisation',
        level: 'acquis',
        ceCodes: ['CE4.04'],
        reflection:
          "J'ai codé toute la vue de révision des candidatures Alumni (recherche, filtres, tri multi-colonnes, pagination, actions groupées) ainsi que l'affichage en cartes avec CriteriaBar pour les événements et les offres. En BUT 1 (SAÉ 2.04), j'avais aussi écrit des vues SQL statistiques sous Oracle avec plusieurs jointures.",
        nextStep:
          'Ajouter des graphiques simples (tableaux de bord) quand c’est utile pour lire les chiffres plus vite.',
        projectSlugs: ['sae-alumni-prea'],
      },
      {
        id: 'C4-N2-AC4',
        code: 'AC 4',
        title: 'Manipuler des données hétérogènes',
        level: 'en_cours',
        ceCodes: ['CE4.02', 'CE4.04'],
        reflection:
          "Je croise déjà plusieurs formats au quotidien : métadonnées EXIF, RAW, HEIC et MP4 en Python (projet-renommage-photos), uploads binaires Multer + EXIF + base SQLite (sql.js) sur mon portfolio, imports CSV vers Oracle (SAÉ 2.04) et flux JSON sur les WebSockets de Dominion. Par contre, je n'ai pas encore vraiment utilisé de base NoSQL documentaire comme MongoDB sur un vrai projet complet.",
        nextStep:
          'Essayer MongoDB ou monter un vrai flux qui croise API REST et fichiers externes au S4 ou en stage.',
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
        level: 'acquis',
        ceCodes: ['CE5.01', 'CE5.04'],
        reflection:
          "Travailler pour le PREA (SAÉ 3.A) m'a montré à quel point un annuaire Alumni touche plusieurs personnes : les secrétariats de 8 départements, le PREA, les admins et les anciens eux-mêmes. Il fallait d'abord bien comprendre tout le circuit (candidature -> détection doublon -> validation -> publication) avant de toucher au code.",
        nextStep:
          'Poser ces flux à plat avec un schéma BPMN ou de séquence plus tôt dans le projet.',
        projectSlugs: ['sae-alumni-prea'],
      },
      {
        id: 'C5-N2-AC2',
        code: 'AC 2',
        title: 'Formaliser les besoins du client et de l’utilisateur',
        level: 'acquis',
        ceCodes: ['CE5.01', 'CE5.02'],
        reflection:
          "Entre mon site pour un commerçant en BTS (La Confiserie Payet), l'interview Escape Game (SAÉ 1.05) et surtout les User Stories revues avec M. Vignal pour la SAÉ 3.A (comme la différence entre homonyme et double diplôme), j'ai appris à poser des questions simples et précises pour éviter les malentendus.",
        nextStep:
          'Écrire des critères d’acceptation plus carrés pour limiter les retours de dernière minute en fin de sprint.',
        projectSlugs: ['sae-alumni-prea'],
      },
      {
        id: 'C5-N2-AC3',
        code: 'AC 3',
        title: 'Identifier les critères de faisabilité d’un projet informatique',
        level: 'acquis',
        ceCodes: ['CE5.03', 'CE5.04'],
        reflection:
          "En SAÉ 3.A, estimer en points d'effort et en valeur client nous a aidés à trier ce qui tenait vraiment dans 3 sprints. Les formats courts comme la Code Game Jam (30h) et la Nuit de l'Info (15h) rappellent vite la même chose : mieux vaut un périmètre réduit qui tourne qu'une longue liste de fonctionnalités à moitié finies.",
        nextStep:
          'Compter plus large pour le temps passé sur l’infra et les déploiements serveur (comme webinfo) dans les estimations.',
        projectSlugs: ['sae-alumni-prea', 'party-on-the-deathfloor', 'village-numerique-resistant'],
      },
      {
        id: 'C5-N2-AC4',
        code: 'AC 4',
        title: 'Définir et mettre en œuvre une démarche de suivi de projet',
        level: 'maitrise',
        ceCodes: ['CE5.01', 'CE5.04'],
        reflection:
          "Après les GANTT et PERT de BUT 1 (SAÉ 2.05), la SAÉ 3.A nous a fait pratiquer Scrum en vrai : sprints de plusieurs semaines, tableau Trello (User Stories, effort, valeur client, burndown, burnup, vélocité), daily meetings, rétrospectives et revues avec le client. Côté code, on travaillait en branches feature/* et Merge Requests sur GitLab.",
        nextStep:
          'Essayer une fois le rôle de Scrum Master pour avoir une vue plus large sur le planning de toute l’équipe.',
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
        level: 'maitrise',
        ceCodes: ['CE1.01', 'CE1.06'],
        reflection:
          "Que ce soit les modules Candidatures, Révision, Événements et Offres (interface, back-end et base) sur la SAÉ 3.A ou le moteur Dominion Seaside en Java 21, je sais partir d'un besoin exprimé et coder la fonctionnalité complète sans oublier les droits, la sécurité et le responsive.",
        nextStep:
          'Prendre en main un framework back-end utilisé en entreprise (Spring Boot) pour préparer le Niveau 3.',
        projectSlugs: ['sae-alumni-prea', 'dominion-seaside'],
      },
      {
        id: 'C1-N2-AC2',
        code: 'AC 2',
        title: 'Appliquer des principes d’accessibilité et d’ergonomie',
        level: 'acquis',
        ceCodes: ['CE1.01', 'CE1.04'],
        reflection:
          "J'y fais beaucoup plus attention qu'en première année. Sur ce portfolio, j'ai retravaillé la lisibilité, retiré le select-none global qui empêchait de copier le texte, ajouté un mode clair bien contrasté, respecté prefers-reduced-motion sur le relief 3D et ajouté un vrai menu mobile. Sur la SAÉ 3.A, j'ai suivi la charte, utilisé des modales <dialog> et mis des retours clairs après chaque action.",
        nextStep:
          'Vérifier systématiquement la navigation au clavier et les attributs ARIA avec Lighthouse ou axe sur mes prochains projets.',
        projectSlugs: ['portfolio-auto-heberge', 'sae-alumni-prea'],
      },
      {
        id: 'C1-N2-AC3',
        code: 'AC 3',
        title: 'Adopter de bonnes pratiques de conception et de programmation',
        level: 'acquis',
        ceCodes: ['CE1.04', 'CE1.06'],
        reflection:
          "Sur mon dépôt Blackjack, j'ai laissé exprès la version procédurale (src/legacy) à côté de la refonte objet (src/oop) : l'écart saute aux yeux. Sur Dominion, j'ai factorisé les cartes d'attaque dans AttackCard. Sur Alumni, j'ai suivi l'architecture MVC, PSR-4, les Builders, DTO et Repositories du projet.",
        nextStep:
          'Passer progressivement à TypeScript sur mes projets front-end et mieux documenter mes dépôts.',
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
        level: 'en_cours',
        ceCodes: ['CE1.03', 'CE1.04'],
        reflection:
          "J'ai écrit des tests unitaires JUnit 5 sur Dominion (CardsTestEtudiants) et testé les triggers PostgreSQL sur la SAÉ Alumni. Par contre, en React et en PHP, je teste encore trop souvent à la main. Je sais que je dois m'améliorer là-dessus.",
        nextStep:
          'Ajouter des tests automatisés (PHPUnit, Vitest ou Playwright) lancés directement dans GitHub Actions.',
        projectSlugs: ['dominion-seaside', 'sae-alumni-prea'],
        externalLinks: [
          { label: 'Tests JUnit 5 - Dominion-Project', url: 'https://github.com/Matis-Chedru/Dominion-Project' },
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
        level: 'acquis',
        ceCodes: ['CE2.01', 'CE2.02'],
        reflection:
          "Sur Dominion Seaside, gérer les piles de cartes (pioche, défausse, main, cartes Duration) et leurs effets en chaîne demandait de choisir les bonnes collections dès le départ. Entre Blackjack et les graphes en SAÉ 2.02, j'ai aussi appris à mieux représenter l'état d'un problème en mémoire.",
        nextStep:
          'Prendre l’habitude de noter et justifier la complexité en temps et en mémoire de mes choix dans la doc.',
        projectSlugs: ['dominion-seaside', 'blackjack-java-engine'],
      },
      {
        id: 'C2-N2-AC2',
        code: 'AC 2',
        title: 'Utiliser des techniques algorithmiques adaptées pour des problèmes complexes',
        level: 'en_cours',
        ceCodes: ['CE2.02', 'CE2.03', 'CE2.04'],
        reflection:
          "La théorie pure reste ce qui me demande le plus de travail, mais je m'en sors bien dès qu'un algo sert à un cas précis : 100 000 simulations Monte-Carlo pour l'IA du Blackjack, formule de Haversine dans IUT Guessr, ou graphes (Kosaraju, Dijkstra) en SAÉ 2.02.",
        nextStep:
          'Continuer à bosser l’algorithmique et les structures avancées en BUT 2 et 3 (RACDV).',
        projectSlugs: ['blackjack-java-engine', 'portfolio-auto-heberge'],
        externalLinks: [
          { label: 'IA Monte-Carlo - blackjack-java-engine', url: 'https://github.com/Matis-Chedru/blackjack-java-engine' },
        ],
      },
      {
        id: 'C2-N2-AC3',
        code: 'AC 3',
        title: 'Comprendre les enjeux et moyens de sécurisation des données et du code',
        level: 'acquis',
        ceCodes: ['CE2.01', 'CE2.04'],
        reflection:
          "Mis en pratique directement sur la SAÉ 3.A : blocage progressif anti brute-force, requêtes préparées PDO contre les injections SQL, échappement des sorties contre les XSS, gestion des rôles RBAC et suivi par token unique. Sur le portfolio, le serveur Express 5 applique des requêtes paramétrées SQLite, un jeton signé HMAC et un rate-limiting.",
        nextStep:
          'Ajouter un outil d’analyse statique automatique dans ma CI.',
        projectSlugs: ['sae-alumni-prea', 'portfolio-auto-heberge'],
      },
      {
        id: 'C2-N2-AC4',
        code: 'AC 4',
        title: 'Évaluer l’impact environnemental et sociétal des solutions proposées',
        level: 'en_cours',
        ceCodes: ['CE2.03', 'CE2.04'],
        reflection:
          "J'applique déjà quelques bons réflexes : images et 34 panoramas convertis en WebP, lazy loading, respect de prefers-reduced-motion et hébergement du portfolio (Node 20 + SQLite sans serveur BDD lourd) sur un simple Raspberry Pi basse conso. En BUT 1 (SAÉ 1.06), j'avais aussi fait une analyse PESTEL sur l'impact de l'IA. Il me manque encore de vraies mesures chiffrées (poids de page, consommation, profilage).",
        nextStep:
          'Passer mes pages dans EcoIndex et Lighthouse pour mesurer concrètement leur poids et fixer des limites.',
        projectSlugs: ['portfolio-auto-heberge'],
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
        level: 'en_cours',
        ceCodes: ['CE6.01', 'CE6.03'],
        reflection:
          "Ma vision vient encore surtout de l'IUT, même si le projet avec le PREA m'a permis de discuter avec un vrai service métier. Je n'ai pas encore fait de stage en entreprise informatique : c'est exactement ce que je cherche pour avril à juillet 2027.",
        nextStep:
          'Découvrir de l’intérieur comment fonctionne une équipe pro (ESN ou service interne) pendant mon stage de S4.',
        projectSlugs: ['sae-alumni-prea'],
      },
      {
        id: 'C6-N2-AC2',
        code: 'AC 2',
        title: 'Appliquer une démarche pour intégrer une équipe informatique au sein d’une organisation',
        level: 'acquis',
        ceCodes: ['CE6.01', 'CE6.02'],
        reflection:
          "En équipe de 6 sur GitLab (conventions de branches, Merge Requests, revues de code) comme pendant la Nuit de l'Info, je commence toujours par lire l'existant et m'aligner sur les règles du groupe avant d'envoyer mes premiers commits.",
        nextStep:
          'Prendre le coup de main pour m’intégrer vite dans une grosse base de code existante en entreprise.',
        projectSlugs: ['sae-alumni-prea', 'village-numerique-resistant'],
      },
      {
        id: 'C6-N2-AC3',
        code: 'AC 3',
        title: 'Mobiliser les compétences interpersonnelles pour intégrer une équipe informatique',
        level: 'maitrise',
        ceCodes: ['CE6.01', 'CE6.04'],
        reflection:
          "Entre mes binômes en Java (Blackjack, Dominion), l'équipe de 6 en SAÉ Alumni, la Code Game Jam (8 personnes de profils différents) et un projet de jeu indé mené sur le côté avec des devs et des graphistes, j'aime bosser en groupe, débloquer les soucis calmement et faire avancer le projet ensemble.",
        nextStep:
          'Continuer à bien documenter mes choix techniques pour que le reste de l’équipe puisse reprendre mon code facilement.',
        projectSlugs: ['sae-alumni-prea', 'party-on-the-deathfloor', 'dominion-seaside'],
      },
      {
        id: 'C6-N2-AC4',
        code: 'AC 4',
        title: 'Rendre compte de son activité professionnelle',
        level: 'acquis',
        ceCodes: ['CE6.02', 'CE6.04'],
        reflection:
          "Entre les daily meetings, les revues de sprint devant M. Vignal (SAÉ 3.A), les README de mes dépôts GitHub (Dominion, Blackjack) et ce portfolio, j'essaie toujours d'expliquer clairement ce que j'ai fait, sans gonfler mon rôle ni cacher les points où j'ai galéré.",
        nextStep:
          'Faire des points d’avancement encore plus courts et directs pendant mon stage.',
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
