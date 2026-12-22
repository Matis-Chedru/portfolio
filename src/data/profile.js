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
    "Je suis en 2e année de BUT Informatique à l'IUT de Montpellier-Sète. Je code surtout en Java, PHP et React, et j'héberge mes projets sous Docker sur un Raspberry Pi. Je cherche un stage pour avril 2027, ou une alternance pour ma 2e et 3e année.",

  story: [
    "J'ai fait une bonne partie de mon collège et de mon lycée au CNED pendant que je vivais en Asie du Sud-Est. Bosser seul à distance m'a vite habitué à m'organiser et à chercher des solutions par moi-même quand je bloque. De retour à La Réunion, j'ai passé un Bac STI2D option SIN (mention Bien), puis commencé un BTS SIO SLAM où j'ai pris mes premières vraies bases en Java, PHP et SQL.",
    "L'année d'après, je suis parti au Québec faire une première année de DEC Informatique au Cégep Beauce-Appalaches. J'y ai découvert le C#, pratiqué l'anglais au quotidien et appris à me débrouiller seul loin de chez moi. Avec des changements administratifs qui rendaient la reconnaissance du diplôme incertaine en France, j'ai préféré rentrer pour rejoindre le BUT Informatique à l'IUT de Montpellier-Sète, en parcours RACDV.",
    "J'apprends mieux en mettant les mains dans le code : monter un outil utile, casser un truc, comprendre pourquoi ça plante et corriger. En dehors des cours, j'auto-héberge mes services sous Linux et Docker sur mon Raspberry Pi, je participe à des game jams et je fais de la photo. Les deux finissent souvent par se croiser, comme pour IUT Guessr ou mes scripts Python de tri photo.",
  ],

  postButGoal:
    "Après le BUT, je veux travailler comme développeur. Je ne me ferme pas à un seul domaine : développement logiciel, web back-end ou full-stack, ou jeu vidéo, les trois m'attirent. Ce qui compte pour moi, c'est d'intégrer une équipe où je pourrai bosser sur de vrais projets et continuer à progresser.",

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
      details: 'Développement logiciel (C#), bases de données et immersion anglophone.',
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
      period: '2023',
      details: 'Option Systèmes d’Information et Numérique (projet IoT chatière connectée Arduino/NFC).',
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
    { name: 'Anglais', level: 'B2 (technique et courant, 1 an au Canada)' },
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
        "Appli MVC PHP maison développée en équipe de 6 (sprints Scrum, GitLab, revues avec le client PREA) pour centraliser les diplômés des 8 départements de l'IUT.",
        "Ma part (~21 %) : Docker et déploiement webinfo, blocage anti brute-force, candidature publique + suivi, doublons multi-départements (ON CONFLICT), révision et module Offres complet.",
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
        'Contrôleur de partie, refactoring des cartes d’attaque (AttackCard) et vérification des règles avec JUnit 5.',
      ],
    },
    portfolio: {
      id: 'portfolio',
      title: 'Portfolio web, IUT Guessr & auto-hébergement',
      period: '2026',
      context: 'Projet personnel',
      stack: ['React 19', 'Node 20', 'Express 5', 'SQLite', 'Docker'],
      highlights: [
        'Site React (relief 3D, galerie photo, CV Studio A4, portfolio d’apprentissage) avec IUT Guessr (34 panoramas 360° du campus).',
        'Serveur Node 20 / Express 5 avec base SQLite (sql.js), upload Multer, API REST et authentification HMAC, déployé en Docker via GitHub Actions sur mon Raspberry Pi.',
      ],
    },
    blackjack: {
      id: 'blackjack',
      title: 'Blackjack Engine & IA Monte-Carlo',
      period: '2025 - 2026',
      context: 'IUT de Montpellier-Sète | Binôme (SAÉ 1.01 & 1.02)',
      stack: ['Java 17', 'POO', 'Probabilités', 'CLI'],
      highlights: [
        'Refonte d’un moteur procédural vers une architecture POO modulaire avec les règles complètes de casino.',
        'IA décisionnelle basée sur 100 000 simulations Monte-Carlo pour choisir l’action la plus rentable.',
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
