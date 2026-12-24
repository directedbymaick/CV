// Tous les textes du site. Chaque fait vient du CV, des diplômes ou des projets :
// ne rien ajouter qui n’ait pas été confirmé par Rayan.

export type Proof = { title: string; text: string };
export type Need = {
  id: string;
  label: string;
  answer: string;
  proofs: Proof[];
  tools: string;
};

export const needs: Need[] = [
  {
    id: "automatiser",
    label: "Automatiser une tâche",
    answer:
      "Je pars de la tâche qui fait perdre du temps, je construis l’outil avec des agents d’IA, puis je vérifie ce qu’il produit.",
    proofs: [
      {
        title: "Mad Makers",
        text: "Un CRM et des campagnes email automatisées, construits sur mesure.",
      },
      {
        title: "Invoka",
        text: "Des tests et des contrôles de sécurité qui se lancent tout seuls à chaque changement.",
      },
    ],
    tools: "Claude Code, Codex, GitHub Actions",
  },
  {
    id: "site",
    label: "Créer un site ou un outil",
    answer:
      "Je comprends le besoin, je conçois, je fais développer par des agents d’IA, je teste et je mets en ligne.",
    proofs: [
      {
        title: "ARMD",
        text: "Le site bilingue d’un cabinet de conseil, livré en six semaines.",
      },
      {
        title: "Invoka",
        text: "Une plateforme communautaire en neuf langues, menée en solo.",
      },
      {
        title: "BIM&CO",
        text: "La gestion du site et de son back-office WordPress.",
      },
    ],
    tools: "Next.js, Astro, WordPress, Framer, Figma, Docker",
  },
  {
    id: "clients",
    label: "Suivre vos clients et prospects",
    answer:
      "J’ai commencé par la relation client. Je sais ce qu’une équipe commerciale attend d’un CRM, parce que j’en ai utilisé avant de créer le mien avec l’IA.",
    proofs: [
      {
        title: "Orange Business Services",
        text: "Le suivi de dix clients, dont ECF et Fayat, et le développement commercial.",
      },
      {
        title: "BIM&CO",
        text: "Le lancement et la gestion des campagnes HubSpot.",
      },
      {
        title: "Sud Toilettes Sèches",
        text: "La prospection par téléphone, par email et sur LinkedIn.",
      },
    ],
    tools: "HubSpot, Sales Navigator, Waalaxy",
  },
  {
    id: "communication",
    label: "Faire circuler l’information",
    answer:
      "Un outil ne sert à rien si l’équipe ne sait pas qu’il existe. J’organise l’information et je la rends facile à trouver.",
    proofs: [
      {
        title: "VINCI Construction",
        text: "La refonte et la gestion de l’arborescence SharePoint, des webinaires et des salons, avec articles, vidéos et infographies.",
      },
      {
        title: "BIM&CO",
        text: "Le calendrier éditorial et les supports visuels et vidéo.",
      },
    ],
    tools: "SharePoint, After Effects, Premiere Pro, Suite Adobe",
  },
  {
    id: "data",
    label: "Mieux utiliser vos données",
    answer:
      "Côté marketing, je connais déjà le suivi d’audience et les campagnes. Le mastère que je vise y ajoutera la méthode d’analyse.",
    proofs: [
      {
        title: "ARMD",
        text: "La mise en place du suivi d’audience avec Google Analytics 4.",
      },
      {
        title: "Invoka",
        text: "Une base PostgreSQL qui range les cartes, les joueurs et les échanges.",
      },
    ],
    tools: "Google Analytics 4, HubSpot, PostgreSQL",
  },
];

export const projects = [
  {
    id: "invoka",
    title: "Invoka",
    kind: "Projet personnel",
    url: "https://invoka.gg",
    text: "Une plateforme communautaire de cartes à collectionner : boosters, marché d’échange, guildes et quiz du jour. En neuf langues, avec plus de 8 000 cartes issues de 45 univers.",
    role: "Tout, en solo : conception, design, développement avec des agents d’IA, tests, mise en ligne et suivi.",
    note: "Projet non officiel. Les personnages et les illustrations appartiennent à leurs éditeurs. Progression d’exemple à l’écran.",
    screen: "invoka",
    video: true,
    alt: "Pages d’Invoka : univers, activités et ouverture de boosters",
  },
  {
    id: "armd",
    title: "ARMD",
    kind: "Projet client",
    url: "https://armdgroup.com",
    text: "Le site bilingue d’un cabinet d’intelligence économique et d’influence stratégique.",
    role: "Direction artistique, design, développement Astro avec des agents d’IA, mise en ligne et suivi d’audience. Livré en six semaines.",
    screen: "armd",
    video: true,
    alt: "Site ARMD : Faites reconnaître votre entreprise à sa juste valeur",
  },
  {
    id: "madmakers",
    title: "Mad Makers",
    kind: "Mon projet de studio",
    url: "https://www.mad-makers.fr",
    text: "Le site de mon studio web et IA, en français et en anglais. Un personnage traverse les réalisations au rythme du défilement.",
    role: "Direction artistique et design. Développement piloté avec l’IA.",
    screen: "madmakers",
    video: true,
    alt: "Site mad-makers.fr : l’ouverture en vidéo, puis un personnage qui traverse les projets",
  },
  {
    id: "maickstream",
    title: "Maickstream",
    kind: "Vidéo, sur mon temps personnel",
    url: "https://www.youtube.com/@maickstream",
    text: "Ma chaîne YouTube, environ 2 000 abonnés. Ici, un montage pour travailler le rythme et les effets.",
    role: "Montage, motion design et identité visuelle, depuis 2022.",
    screen: "maickstream",
    video: true,
    alt: "Montage vidéo : extraits d’animation et effets de lumière",
  },
];

export const concepts = [
  {
    id: "expelled",
    title: "EXPELLED",
    url: "https://directedbymaick.github.io",
    text: "Un jeu de cartes en ligne avec boosters, collection et arène contre l’IA. Illustrations créées avec Midjourney et ChatGPT Images 2.",
    screen: "expelled",
    video: false,
    alt: "Trois cartes illustrées du jeu EXPELLED",
  },
  {
    id: "frieren",
    title: "Frieren",
    url: "https://frierenconcept.netlify.app",
    text: "Un site hommage à la série, avec animations au défilement et vidéo. Concept personnel, sans lien avec les ayants droit.",
    screen: "frieren",
    video: true,
    alt: "Page d’accueil du concept Frieren : un lac et une forêt",
  },
  {
    id: "riot",
    title: "Riot MMO",
    url: "https://riot-mmo.mad-makers.fr",
    text: "L’univers de Runeterra à explorer sur une carte 3D. Concept personnel, indépendant de Riot Games.",
    screen: "riot",
    video: true,
    alt: "Page d’accueil du concept Riot MMO : le mot Runeterra devant un paysage de ruines",
  },
];

export type Step = {
  date: string;
  company: string;
  role: string;
  work: string;
  study?: { school: string; title: string; detail: string; list?: { name: string; code: string }[]; more?: string };
  planned?: boolean;
};

// Du plus récent au plus ancien : le poste à gauche, ce que j’apprenais en même temps à droite.
export const path: Step[] = [
  {
    date: "2027",
    company: "Votre entreprise",
    role: "Alternance de 12 à 24 mois",
    work: "Je peux commencer dès la signature du contrat.",
    study: {
      school: "ISCOD",
      title: "Mastère Transformation Digitale, Data et IA",
      detail: "ISCOD, Bac+5, 100 % à distance. Candidature en cours.",
    },
    planned: true,
  },
  {
    date: "Depuis sept. 2025",
    company: "Mad Makers",
    role: "Mon projet de studio web et IA",
    work: "Un premier site client livré, un CRM et des campagnes email automatisées.",
  },
  {
    date: "Déc. 2024 à sept. 2025",
    company: "VINCI Construction",
    role: "Chargé de mission marketing digital et communication, en alternance",
    work: "Refonte et gestion de l’arborescence SharePoint, webinaires et salons, articles et vidéos. Projets menés avec les équipes internes et des partenaires externes.",
    study: {
      school: "École DSP",
      title: "Manager de la Stratégie Marketing",
      detail: "École DSP, 2e année. Diplôme de niveau Bac+5.",
    },
  },
  {
    date: "2023 à 2024",
    company: "BIM&CO",
    role: "Expert marketing digital, en alternance",
    work: "Campagnes HubSpot, gestion du site WordPress, supports visuels et vidéo, calendrier éditorial.",
    study: {
      school: "École DSP",
      title: "Manager de la Stratégie Marketing",
      detail: "École DSP, 1re année.",
    },
  },
  {
    date: "Depuis 2022",
    company: "Maickstream",
    role: "Créateur de contenu, sur mon temps personnel",
    work: "Vidéos et directs sur YouTube et Twitch, montage, motion design et identité visuelle de la chaîne.",
  },
  {
    date: "2021 à 2022",
    company: "Sud Toilettes Sèches",
    role: "Contenu et développement commercial, en alternance",
    work: "Contenus et réseaux sociaux, prospection par téléphone, par email et sur LinkedIn.",
    study: {
      school: "ISCOD",
      title: "Master Marketing Digital",
      detail: "ISCOD, 1re année, non poursuivi.",
    },
  },
  {
    date: "2020 à 2021",
    company: "Ineoprod",
    role: "Contenu et développement commercial, en alternance",
    work: "Supports visuels et vidéo, animation des réseaux sociaux, prospection.",
    study: {
      school: "Césame Sup",
      title: "Bachelor Responsable Marketing Opérationnel",
      detail: "Césame Sup.",
    },
  },
  {
    date: "Nov. 2019 à sept. 2020",
    company: "Adéna",
    role: "Cofondateur de la plateforme e‑commerce",
    work: "Création et gestion de la boutique Shopify, sélection des produits, référencement et campagnes Facebook Ads.",
  },
  {
    date: "2016 à 2019",
    company: "Orange Business Services",
    role: "Gestionnaire de portefeuille",
    work: "Suivi de dix clients, dont ECF et Fayat, développement commercial et animation de challenges internes.",
    study: {
      school: "CCI Sud Formation",
      title: "Gestionnaire d’Unité Commerciale",
      detail: "CCI Sud Formation, 2016 à 2018. Bac+2, niveau BTS.",
    },
  },
];

export const skills = [
  { label: "IA et automatisation", tools: "Claude Code, Codex, Antigravity, Midjourney, ChatGPT Images, Grok Imagine" },
  { label: "Web, développement assisté par IA", tools: "Next.js, TypeScript, Astro, PostgreSQL, Docker, WordPress, Framer, Figma, Three.js, Vercel, SEO technique, Accessibilité" },
  { label: "Marketing et clients", tools: "HubSpot, LinkedIn Sales Navigator, Waalaxy, Facebook Ads, Shopify, Google Analytics 4" },
  { label: "Communication et vidéo", tools: "SharePoint, After Effects, Premiere Pro, Suite Adobe" },
];

export const links = {
  email: "rayan.mpondo@gmail.com",
  phone: "07 66 03 98 08",
  phoneHref: "tel:+33766039808",
  linkedin: "https://www.linkedin.com/in/rayan-m-3a8ba6145/",
  youtube: "https://www.youtube.com/@maickstream",
  instagram: "https://www.instagram.com/darthmaick/",
  twitch: "https://www.twitch.tv/maickstream",
  cv: "/CV_Rayan_MPONDO.pdf",
};
