export interface GlossaryEntry {
  term: string;
  era: string;
  definition: string;
}

export interface BibliographyEntry {
  title: string;
  author: string;
  source: string;
  url: string;
}

export const HERITAGE_GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Tophet',
    era: 'Punique',
    definition:
      'Sanctuaire à ciel ouvert de Carthage (Salammbô) où étaient déposées urnes et stèles votives dédiées à Tanit et Baal Hammon.'
  },
  {
    term: 'Cothon',
    era: 'Punique',
    definition:
      'Port militaire circulaire artificiel de Carthage pouvant abriter jusqu’à 220 navires de guerre sous des cales couvertes autour de l’île de l’Amirauté.'
  },
  {
    term: 'Byrsa',
    era: 'Punique / Romain',
    definition:
      'Colline fortifiée servant de citadelle à Carthage, puis réaménagée par les Romains en grand forum civique dominant le golfe de Tunis.'
  },
  {
    term: 'Tesselle',
    era: 'Romain',
    definition:
      'Petit cube de pierre, marbre ou pâte de verre assemblé à la main pour composer les mosaïques monumentales du Bardo et d’El Jem.'
  },
  {
    term: 'Togatus',
    era: 'Romain',
    definition:
      'Statue honorifique représentant un citoyen ou magistrat romain revêtu de la toge, symbole de son statut civique.'
  },
  {
    term: 'Naîskos',
    era: 'Romain',
    definition:
      'Petit édifice temple en marbre abritant une statue de culte, comme le sanctuaire de Déméter provenant de Thuburbo Majus.'
  },
  {
    term: 'Ribat',
    era: 'Médiéval',
    definition:
      'Forteresse monastique islamique (Monastir, Sousse) édifiée sur la côte tunisienne à l’époque aghlabide pour surveiller la Méditerranée.'
  },
  {
    term: 'Qallaline',
    era: 'Moderne',
    definition:
      'Céramique tunisienne émaillée à motifs floraux et géométriques bleus, verts et ocres, célèbre à la zaouïa de Sidi Sahbi à Kairouan.'
  },
  {
    term: 'Kbou',
    era: 'Traditionnel',
    definition:
      'Alcôve centrale surélevée d’une maison tunisienne traditionnelle (dar), décorée de stucs ciselés, faïences et boiseries peintes.'
  },
  {
    term: 'Sabil',
    era: 'Traditionnel',
    definition:
      'Fontaine publique murale en marbre placée dans les médinas pour offrir de l’eau potable aux passants et pèlerins.'
  }
];

export const HERITAGE_BIBLIOGRAPHY: BibliographyEntry[] = [
  {
    title: 'Les stèles puniques de Carthage au musée du Louvre',
    author: 'Hélène Le Meaux (dir.)',
    source: 'Musée du Louvre — Open Access',
    url: 'https://livres.louvre.fr/steles-puniques-carthage/'
  },
  {
    title: 'Amphithéâtre d’El Jem (Thysdrus)',
    author: 'Centre du patrimoine mondial',
    source: 'UNESCO (Liste n°38)',
    url: 'https://whc.unesco.org/fr/list/38/'
  },
  {
    title: 'Dougga / Thugga',
    author: 'Centre du patrimoine mondial',
    source: 'UNESCO (Liste n°794)',
    url: 'https://whc.unesco.org/fr/list/794/'
  },
  {
    title: 'Site archéologique de Carthage',
    author: 'Centre du patrimoine mondial',
    source: 'UNESCO (Liste n°37)',
    url: 'https://whc.unesco.org/fr/list/37/'
  },
  {
    title: 'Collections et numérisation du Bardo',
    author: 'Institut National du Patrimoine / AMVPPC',
    source: 'Musée National du Bardo',
    url: 'https://www.bardomuseum.tn/'
  },
  {
    title: 'Amphitheatre of Carthage — Terrestrial LiDAR',
    author: 'Projet UE ATHENA',
    source: 'Open Heritage 3D (DOI: 10.26301/qkhk-s475)',
    url: 'https://openheritage3d.org/'
  }
];

export const GUIDED_TOUR_IDS: string[] = [
  'tanit-stela',
  'draped-statue-byrsa',
  'shield-ksour-essef',
  'bardo-theseus-labyrinth',
  'dougga-roman-theatre',
  'house-of-amphitrite',
  'zaghouan-niche',
  'mausolee-kairouan',
  'ribat-sousse',
  'el-jem-amphitheatre'
];
