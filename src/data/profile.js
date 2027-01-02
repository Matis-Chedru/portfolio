export const profileData = {
  identity: {
    firstName: 'Matis',
    lastName: 'Chedru',
    fullName: 'Matis Chedru',
    role: 'Étudiant en BUT 2 Informatique - Parcours RACDV',
    headline: 'Développeur logiciel et web en formation',
    location: 'Montpellier (34)',
    city: 'Montpellier (34)',
    phone: '+33 7 67 26 33 55',
    license: 'Permis B',
    email: 'matis.chedru@gmail.com',
    website: 'matis-chedru.fr',
    websiteUrl: 'https://matis-chedru.fr',
    github: 'github.com/Matis-Chedru',
    githubUrl: 'https://github.com/Matis-Chedru',
    linkedin: 'linkedin.com/in/matis-chedru',
    linkedinUrl: 'https://www.linkedin.com/in/matis-chedru/',
    availability: 'Stage Avr.-Juil. 2027 · Alternance 2027-2028',
  },

  intro:
    "Étudiant en 2e année de BUT Informatique à l'IUT de Montpellier-Sète. Je développe surtout en Java, PHP et React, et j'auto-héberge mes projets sous Docker sur mon Raspberry Pi. Je cherche un stage dès avril 2027 ou une alternance pour la suite du BUT.",

  story: [
    "J'ai commencé le collège à La Réunion en 2016, puis je suis parti en juin 2019 au Cambodge pour faire ma 3e et le début du lycée via le CNED. Travailler seul à distance oblige vite à s'organiser quand on bloque. De retour à La Réunion en 2021, j'ai eu droit à une petite surprise à la rentrée : inscrit au départ en 2nde Pro SN pour faire de l'info, il n'y avait plus de place et l'établissement m'a affecté directement en 1re STI2D SIN sans redoubler. J'ai décroché le bac mention Bien en 2023, puis commencé un BTS SIO en préparant en parallèle un départ au Canada avec la Région Réunion.",
    "En août 2024, je suis parti au Québec faire une première année de DEC Informatique au Cégep Beauce-Appalaches à Saint-Georges. J'y ai découvert le C# et vécu une vraie année d'autonomie avec plusieurs jobs étudiants. Avec les changements de lois sur l'immigration et le contexte politique nord-américain, j'ai préféré ne pas prendre le risque d'aller au bout de trois ans d'études pour rentrer avec un diplôme incertain en France. Je suis donc revenu rejoindre le BUT Informatique à Montpellier, en parcours RACDV.",
    "Ce que j'aime en informatique, c'est construire des projets complets qui servent vraiment, pas seulement enchaîner des exercices isolés. En dehors des cours, j'héberge mes propres services sous Linux et Docker sur un Raspberry Pi, je participe à des game jams, je cuisine et je fais de la photo. Ces centres d'intérêt se croisent souvent : c'est comme ça que sont nés mon script Python de tri photo et IUT Guessr.",
  ],

  postButGoal:
    "Après le BUT, je vise un poste de développeur. Logiciel, web (back-end ou full-stack) ou jeu vidéo, les trois domaines m'intéressent et je ne veux pas m'enfermer trop tôt dans une seule spécialité. Je cherche surtout une équipe avec de vrais projets techniques sur lesquels continuer à progresser.",

  skillGroups: [
    {
      id: 'backend-app',
      label: 'Langages & Frameworks',
      items: ['Java', 'JavaFX', 'React', 'Node.js / Express', 'JavaScript', 'PHP 8.4', 'C', 'C#', 'Tailwind CSS', 'HTML5 / CSS3'],
    },
    {
      id: 'data-quality',
      label: 'Données & Qualité',
      items: ['PostgreSQL', 'SQLite', 'SQL', 'PL/SQL', 'JUnit', 'Modélisation UML', 'Architecture MVC'],
    },
    {
      id: 'tools-devops',
      label: 'Outils, DevOps & Méthodes',
      items: ['Git / GitHub / GitLab', 'Docker', 'Linux', 'Agile Scrum', 'IntelliJ / WebStorm', 'VS Code'],
    },
    {
      id: 'learning',
      label: 'En apprentissage',
      items: ['TypeScript', 'Next.js', 'Spring Boot'],
    },
  ],

  education: [
    {
      degree: 'BUT Informatique - Parcours RACDV (2e année)',
      school: 'IUT de Montpellier-Sète, Montpellier',
      period: '2025 - 2028',
      details: 'Réalisation d’applications : conception, développement, validation.',
    },
    {
      degree: 'DEC Informatique (1re année)',
      school: 'Cégep Beauce-Appalaches, Saint-Georges (Québec)',
      period: '2024 - 2025',
      details: 'Développement logiciel (C#) et bases de données.',
    },
    {
      degree: 'BTS SIO - Option SLAM (1er semestre)',
      school: 'Lycée Pierre Poivre, La Réunion',
      period: '2023 - 2024',
      details: 'Bases en POO, Java, PHP, SQL et web (projet client La Confiserie Payet).',
    },
    {
      degree: 'Baccalauréat STI2D - Mention Bien',
      school: 'Lycée des Trois Bassins, La Réunion',
      period: '2021 - 2023',
      details: 'Option Systèmes d’Information et Numérique (projet IoT chatière connectée Arduino/NFC). Affecté directement en 1re à la place d’une 2nde Pro SN complète.',
    },
  ],

  experiences: [
    {
      role: 'Postes polyvalents & service client (Canada)',
      company: 'Les Pères Nature, McDonald’s, Dollarama - Sainte-Marie (Québec)',
      period: 'Août - Nov. 2024',
      summary:
        'Commis boucherie, équipier et employé de magasin : caisse, mise en rayon, stocks, accueil client et fermetures.',
    },
    {
      role: 'Employé de boulangerie',
      company: 'Greg Beauchet - Kampot (Cambodge)',
      period: 'Mai - Juin 2021',
      summary:
        'Préparation de pains et pâtisseries, suivi des dosages, accueil client et caisse.',
    },
  ],

  languages: [
    { name: 'Français', level: 'Langue maternelle' },
    { name: 'Anglais', level: 'B2 (technique et courant)' },
  ],

  interests: [
    'Photographie (numérique Nikon D5300 et argentique)',
    'Matériel informatique (montage et diagnostic)',
    'Projets IoT et auto-hébergement (Raspberry Pi, Docker)',
    'Jeux vidéo indépendants et game jams',
  ],

  projects: {
    alumni: {
      id: 'alumni',
      title: 'Plateforme web Alumni (P.R.E.A) - SAÉ 3.A',
      period: '2026',
      context: 'IUT de Montpellier-Sète | Équipe de 6 (Agile Scrum)',
      stack: ['PHP 8.4', 'PostgreSQL', 'Docker', 'Bulma', 'Scrum'],
      highlights: [
        "Application MVC PHP codée sans framework en équipe de 6 (4 sprints Scrum, GitLab, revues avec le client PREA) pour centraliser les diplômés des 8 départements de l'IUT.",
        "Ma part (~21 %) : environnement Docker et mise en ligne sur le serveur de l'IUT, connexion anti brute-force, candidature avec suivi, gestion des doublons multi-départements, revue des demandes et module Offres complet.",
      ],
    },
    dominion: {
      id: 'dominion',
      title: 'Dominion Seaside - Moteur & IHM JavaFX',
      period: '2026',
      context: 'IUT de Montpellier-Sète | Binôme (SAÉ 2.01)',
      stack: ['Java 21', 'JavaFX', 'WebSockets', 'JUnit 5'],
      highlights: [
        'Moteur de deck-building en Java (MVC, Observer, Façade) relié à un client graphique JavaFX via WebSockets Tyrus.',
        'Contrôleur de partie, factorisation des cartes d’attaque en orienté objet et vérification des règles avec JUnit 5.',
      ],
    },
    portfolio: {
      id: 'portfolio',
      title: 'Portfolio web auto-hébergé (matis-chedru.fr)',
      period: '2026',
      context: 'Projet personnel',
      stack: ['React 19', 'Node 20', 'Express 5', 'SQLite', 'Docker', 'Cloudflare Tunnel'],
      highlights: [
        'Application React 19 (fond 3D Three.js, galerie photo avec lecture EXIF et import mobile, CV Studio A4) reliée à un serveur Node 20 / Express 5, SQLite et Sharp.',
        'Déployé sous Docker sur Raspberry Pi via GitHub Actions, exposé en HTTPS par Cloudflare Tunnel (zéro port ouvert) avec sauvegardes nocturnes sur Google Drive.',
      ],
    },
    blackjack: {
      id: 'blackjack',
      title: 'Blackjack Engine & IA Monte-Carlo',
      period: '2025 - 2026',
      context: 'IUT de Montpellier-Sète | Binôme (SAÉ 1.01 & 1.02)',
      stack: ['Java 17', 'POO', 'TeaVM', 'Monte-Carlo'],
      highlights: [
        'Refonte d’un moteur procédural vers une architecture POO modulaire avec les règles complètes de casino.',
        'IA décisionnelle basée sur 100 000 simulations Monte-Carlo, compilée en JavaScript via TeaVM pour être jouable directement sur le portfolio.',
      ],
    },
    gamejam: {
      id: 'gamejam',
      title: 'Party on the Deathfloor - Code Game Jam',
      period: 'Janv. 2026',
      context: 'Game Jam 30h | Équipe de 8',
      stack: ['Godot', 'GDScript', 'Git'],
      highlights: [
        'Jeu de gestion horrifique 2D codé en 30h sous Godot : mécaniques de gameplay en GDScript et déclencheurs audio.',
      ],
    },
  },
};
