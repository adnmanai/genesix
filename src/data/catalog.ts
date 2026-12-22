import { CatalogAsset } from '../types';

export function resolveAssetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${normalizedBase}${normalizedPath}`;
}

export function getSketchfabEmbedUrl(uid: string, autostart = true): string {
  const params = new URLSearchParams({
    autostart: autostart ? '1' : '0',
    ui_theme: 'dark',
    ui_infos: '0',
    ui_hint: '0',
    ui_watermark: '0',
    dnt: '1'
  });
  return `https://sketchfab.com/models/${uid}/embed?${params.toString()}`;
}

const DEFAULT_CAMERA_PRESETS = {
  hero: [2.1, 1.25, 2.55] as [number, number, number],
  detail: [0.85, 0.95, 1.6] as [number, number, number],
  side: [3.0, 1.05, 0.25] as [number, number, number],
  top: [0.2, 3.1, 1.15] as [number, number, number]
};

export const CATALOG_ASSETS: CatalogAsset[] = [
  // =========================================================================
  // CARTHAGE — Punic & Roman Carthage Photogrammetry (Tanit XR & British Museum)
  // =========================================================================
  {
    id: 'tanit-stela',
    title: 'Tanit Stela — Tophet of Salammbô',
    subtitle: 'Carved Punic funerary stela bearing the emblem of Tanit',
    category: 'carthage',
    sourceType: 'sketchfab',
    sketchfabUid: '0eee16f1c7444d7ca1a1735b7341bf93',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/tanit-stela-tophet-of-salammbo-carthage-0eee16f1c7444d7ca1a1735b7341bf93',
    faceCount: 40635,
    location: 'Tophet of Salammbô, Carthage',
    era: 'Punic Era (c. 4th–2nd c. BCE)',
    description:
      'A 3D photogrammetry scan of a Punic funerary stela from the Tophet of Salammbô in ancient Carthage. Carved in limestone with the iconic sign of Tanit—triangle body, horizontal arms, and circular head—it honors the chief goddess of the Carthaginian pantheon.',
    thumbnailFile: 'thumbnails/tanit-stela.jpg',
    realWorldHeightM: 0.72,
    dimensionsLabel: '~32 × 18 × 72 cm',
    materialsSummary: 'Carved Limestone · Photogrammetry',
    extensions: ['Photogrammetry', 'Downloadable', 'Tanit XR'],
    featured: true,
    license: 'CC BY-NC-SA 4.0',
    attribution: 'Tanit XR',
    accentColor: '#d9a45c',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'punic-stelae-row',
    title: 'Punic Stelae Row — Tophet Sanctuary',
    subtitle: 'Aligned votive limestone stelae dedicated to Tanit & Baal Hammon',
    category: 'carthage',
    sourceType: 'sketchfab',
    sketchfabUid: '1269a3be60294870ad6a9a29bbbf02fc',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/punic-stelae-row-tophet-of-salammbo-carthage-1269a3be60294870ad6a9a29bbbf02fc',
    faceCount: 196878,
    location: 'Tophet of Salammbô, Carthage',
    era: 'Punic Era',
    description:
      'In-situ row of limestone votive stelae inside the sacred precinct of the Tophet of Salammbô, where Carthaginians placed inscribed urns and upright markers dedicated to Tanit and Baal Hammon.',
    thumbnailFile: 'thumbnails/punic-stelae-row.jpg',
    realWorldHeightM: 0.95,
    dimensionsLabel: '~240 × 65 × 95 cm',
    materialsSummary: 'Weathered Limestone · Multi-object Scan',
    extensions: ['Photogrammetry', 'Downloadable', 'Tanit XR'],
    license: 'CC BY-NC-SA 4.0',
    attribution: 'Tanit XR',
    accentColor: '#c9975a',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'draped-statue-byrsa',
    title: 'Draped Statue — Byrsa Hill',
    subtitle: 'Youthful marble sculpture from the ancient citadel of Carthage',
    category: 'carthage',
    sourceType: 'sketchfab',
    sketchfabUid: 'd8c04395c7a341c48c76078ff5f97fd8',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/draped-statue-byrsa-hill-carthage-d8c04395c7a341c48c76078ff5f97fd8',
    faceCount: 221217,
    location: 'Byrsa Hill, Carthage',
    era: 'Roman Carthage (1st–3rd c. CE)',
    description:
      'Marble portrait sculpture representing a youthful figure in a long draped garment discovered on Byrsa Hill, the monumental civic and religious citadel overlooking ancient Carthage.',
    thumbnailFile: 'thumbnails/draped-statue-byrsa.jpg',
    realWorldHeightM: 1.68,
    dimensionsLabel: '~62 × 54 × 168 cm',
    materialsSummary: 'Carved Marble · High-Detail Scan',
    extensions: ['Photogrammetry', 'Downloadable', 'Tanit XR'],
    license: 'CC BY-NC-SA 4.0',
    attribution: 'Tanit XR',
    accentColor: '#d7cec2',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'togatus-byrsa',
    title: 'Roman Togatus Statue — Byrsa Hill',
    subtitle: 'Headless marble toga statue symbolizing Roman civic status',
    category: 'carthage',
    sourceType: 'sketchfab',
    sketchfabUid: '365add8c1b6d4b23b78ea709e4c6b9d5',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/roman-togatus-statue-byrsa-hill-carthage-365add8c1b6d4b23b78ea709e4c6b9d5',
    faceCount: 89783,
    location: 'Byrsa Hill, Carthage',
    era: 'Roman Carthage (1st–2nd c. CE)',
    description:
      'Classic Roman togatus figure discovered on Byrsa Hill. Deeply carved drapery folds across the torso preserve elite Roman sculptural craftsmanship following Carthage’s rebuilding.',
    thumbnailFile: 'thumbnails/togatus-byrsa.jpg',
    realWorldHeightM: 1.72,
    dimensionsLabel: '~68 × 48 × 172 cm',
    materialsSummary: 'Carved Marble · Photogrammetry',
    extensions: ['Photogrammetry', 'Downloadable', 'Tanit XR'],
    license: 'CC BY-NC-SA 4.0',
    attribution: 'Tanit XR',
    accentColor: '#c8bfb2',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'male-torso-villas',
    title: 'Male Torso — Roman Villas',
    subtitle: 'Classical marble torso from the residential quarter of Carthage',
    category: 'carthage',
    sourceType: 'sketchfab',
    sketchfabUid: '270d8a2a7118407a8bf9ae124b7e3fff',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/male-torso-statue-roman-villas-of-carthage-270d8a2a7118407a8bf9ae124b7e3fff',
    faceCount: 103652,
    location: 'Roman Villas, Carthage',
    era: 'Roman Carthage (2nd–3rd c. CE)',
    description:
      'Sculpted male marble torso unearthed among the hillside Roman villas of Carthage, echoing Hellenistic ideals of musculature and classical proportion.',
    thumbnailFile: 'thumbnails/male-torso-villas.jpg',
    realWorldHeightM: 1.15,
    dimensionsLabel: '~56 × 38 × 115 cm',
    materialsSummary: 'Classical Marble · Photogrammetry',
    extensions: ['Photogrammetry', 'Downloadable', 'Tanit XR'],
    license: 'CC BY-NC-SA 4.0',
    attribution: 'Tanit XR',
    accentColor: '#d0c4b4',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'corinthian-capital-byrsa',
    title: 'Corinthian Capital — Byrsa Hill',
    subtitle: 'Optimized acanthus-leaf architectural capital for WebXR',
    category: 'carthage',
    sourceType: 'sketchfab',
    sketchfabUid: '96a069b90cdf46159db2ca8e9b1cdd23',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/corinthian-capital-byrsa-hill-carthage-96a069b90cdf46159db2ca8e9b1cdd23',
    faceCount: 17943,
    location: 'Byrsa Hill, Carthage',
    era: 'Roman Carthage',
    description:
      'Lightweight optimized 3D scan of a carved Corinthian column capital from Byrsa Hill, ideal for real-time AR/VR architectural reconstruction scenes.',
    thumbnailFile: 'thumbnails/corinthian-capital-byrsa.jpg',
    realWorldHeightM: 0.78,
    dimensionsLabel: '~85 × 85 × 78 cm',
    materialsSummary: 'Carved Marble · Mobile-Optimized',
    extensions: ['Low-Poly Scan', 'Downloadable', 'CC BY'],
    license: 'CC BY 4.0',
    attribution: 'danielgo257 / Tanit XR',
    accentColor: '#bfa98a',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'reclining-figure-byrsa',
    title: 'Reclining Figure — Byrsa Hill',
    subtitle: 'Optimized sculpted relief figure from Carthage citadel',
    category: 'carthage',
    sourceType: 'sketchfab',
    sketchfabUid: 'c4e20003209a48d0a384d6eaf7e175cb',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/reclining-figure-byrsa-hill-carthage-opt-c4e20003209a48d0a384d6eaf7e175cb',
    faceCount: 22586,
    location: 'Byrsa Hill, Carthage',
    era: 'Roman Carthage',
    description:
      'Decimated WebXR-ready photogrammetry scan of a reclining classical stone figure from the Byrsa Hill archaeological grounds in Carthage.',
    thumbnailFile: 'thumbnails/reclining-figure-byrsa.jpg',
    realWorldHeightM: 0.64,
    dimensionsLabel: '~130 × 52 × 64 cm',
    materialsSummary: 'Carved Stone · Mobile-Optimized',
    extensions: ['Low-Poly Scan', 'Downloadable', 'CC BY'],
    license: 'CC BY 4.0',
    attribution: 'danielgo257 / Tanit XR',
    accentColor: '#cbbba3',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'gemellus-tombstone',
    title: 'Gemellus Carthage Tombstone',
    subtitle: 'Inscribed Roman funerary monument from Carthage',
    category: 'carthage',
    sourceType: 'sketchfab',
    sketchfabUid: 'ca349ace9809483c853e06369d635d39',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/gemellus-carthage-tombstone-ca349ace9809483c853e06369d635d39',
    faceCount: 24170,
    location: 'British Museum (from Carthage)',
    era: 'Roman Era',
    description:
      'Photogrammetry scan of the inscribed Gemellus funerary tombstone originally from Carthage and preserved in the British Museum collection.',
    thumbnailFile: 'thumbnails/gemellus-tombstone.jpg',
    realWorldHeightM: 0.62,
    dimensionsLabel: '~42 × 18 × 62 cm',
    materialsSummary: 'Engraved Stone · Museum Scan',
    extensions: ['British Museum', 'Downloadable', 'CC BY'],
    license: 'CC BY 4.0',
    attribution: 'artfletch (British Museum)',
    accentColor: '#b5a898',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },

  // =========================================================================
  // TUNISIA HERITAGE — Bardo Museum, Zaghouan, Medina of Tunis, Kairouan, Sidi Bou Said
  // =========================================================================
  {
    id: 'bardo-mosaic-sidi-ghrib',
    title: 'Sidi Ghrib Mosaic — Bardo Museum',
    subtitle: 'Monumental Roman floor mosaic preserved in Tunis',
    category: 'tunisia',
    sourceType: 'sketchfab',
    sketchfabUid: '573b4526b7db406c95f5aa8991370ac0',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/mosaic-sidi-ghrib-bardo-museum-tunis-573b4526b7db406c95f5aa8991370ac0',
    faceCount: 982351,
    location: 'Bardo National Museum, Tunis',
    era: 'Late Roman (4th–5th c. CE)',
    description:
      'High-resolution photogrammetry capture of the famed Sidi Ghrib villa mosaic housed at the Bardo National Museum in Tunis—one of the world’s greatest collections of Roman mosaics.',
    thumbnailFile: 'thumbnails/bardo-mosaic-sidi-ghrib.jpg',
    realWorldHeightM: 0.12,
    dimensionsLabel: '~420 × 310 × 12 cm',
    materialsSummary: 'Polychrome Tesserae · High-Res Scan',
    extensions: ['Bardo Museum', 'Downloadable', 'CC BY'],
    license: 'CC BY 4.0',
    attribution: 'juanbrualla / Arqueomodel3D',
    accentColor: '#c98850',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'zaghouan-niche',
    title: 'Sacred Niche — Zaghouan Water Temple',
    subtitle: 'Roman Nymphaeum sanctuary feeding the Carthage aqueduct',
    category: 'tunisia',
    sourceType: 'sketchfab',
    sketchfabUid: '7c77b1b720e844f59b1cdf7b728fd744',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/sacred-niche-roman-water-temple-zaghouan-7c77b1b720e844f59b1cdf7b728fd744',
    faceCount: 167779,
    location: 'Zaghouan Water Temple (Nymphaeum)',
    era: 'Roman Era (2nd c. CE)',
    description:
      'Architectural scan of a carved sacred niche from the monumental Roman Water Temple at Zaghouan—the springhead that supplied fresh mountain water to Carthage via a 132 km aqueduct.',
    thumbnailFile: 'thumbnails/zaghouan-niche.jpg',
    realWorldHeightM: 2.8,
    dimensionsLabel: '~185 × 95 × 280 cm',
    materialsSummary: 'Carved Limestone · Architectural Scan',
    extensions: ['Photogrammetry', 'Downloadable', 'Tanit XR'],
    license: 'CC BY-NC-SA 4.0',
    attribution: 'Tanit XR',
    accentColor: '#d1b07b',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'medina-door',
    title: 'Traditional Door — Medina of Tunis',
    subtitle: 'Iconic arched doorway with ornate iron studs and limestone frame',
    category: 'tunisia',
    sourceType: 'sketchfab',
    sketchfabUid: 'fc33fb7304074639ba0d2736b665e8fd',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/traditional-door-medina-of-tunis-fc33fb7304074639ba0d2736b665e8fd',
    faceCount: 41847,
    location: 'Medina of Tunis (UNESCO)',
    era: 'Ottoman / Husainid Era',
    description:
      'Detailed scan of a heritage doorway from the UNESCO-listed Medina of Tunis featuring sculpted stone voussoirs, painted timber panels, and traditional decorative nailwork.',
    thumbnailFile: 'thumbnails/medina-door.jpg',
    realWorldHeightM: 2.35,
    dimensionsLabel: '~155 × 28 × 235 cm',
    materialsSummary: 'Painted Timber · Carved Stone',
    extensions: ['UNESCO Site', 'Downloadable', 'CC BY'],
    license: 'CC BY 4.0',
    attribution: 'EunjeongYu / Tanit XR',
    accentColor: '#5c95c9',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'medina-bir-well',
    title: 'Bir (Traditional Well) — Medina of Tunis',
    subtitle: 'Historic courtyard marble wellhead with alternating voussoirs',
    category: 'tunisia',
    sourceType: 'sketchfab',
    sketchfabUid: '74d3a1ca1aaf4f5381c2912a581d1afd',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/birtraditionalwell-74d3a1ca1aaf4f5381c2912a581d1afd',
    faceCount: 10040,
    location: 'Medina of Tunis',
    era: 'Traditional Tunisian Architecture',
    description:
      'Compact 3D scan of a traditional Tunisian courtyard well (Bir) built with marble columns, black-and-white arched voussoirs, and geometric ceramic tilework.',
    thumbnailFile: 'thumbnails/medina-bir-well.jpg',
    realWorldHeightM: 1.65,
    dimensionsLabel: '~92 × 92 × 165 cm',
    materialsSummary: 'Marble · Ceramic Tile · Low-Poly',
    extensions: ['Low-Poly Scan', 'Downloadable', 'CC BY'],
    license: 'CC BY 4.0',
    attribution: 'EunjeongYu / Tanit XR',
    accentColor: '#7ea4b8',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'kairouan-tilework-panel',
    title: 'Tilework Panel — Mausoleum of Sidi Sahbi',
    subtitle: 'Glazed geometric ceramic wall panel from Kairouan',
    category: 'tunisia',
    sourceType: 'sketchfab',
    sketchfabUid: 'af6858454d664099a006ff39cb8bd08b',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/tilework-wall-panel-mausoleum-of-sidi-sahbi-af6858454d664099a006ff39cb8bd08b',
    faceCount: 30800,
    location: 'Mausoleum of Sidi Sahbi, Kairouan',
    era: '17th c. CE',
    description:
      'Photogrammetry panel capturing vibrant hand-glazed Tunisian ceramic tilework (qallaline) from the famed Mausoleum of Sidi Sahbi in the holy city of Kairouan.',
    thumbnailFile: 'thumbnails/kairouan-tilework-panel.jpg',
    realWorldHeightM: 1.85,
    dimensionsLabel: '~145 × 12 × 185 cm',
    materialsSummary: 'Glazed Ceramic · Photogrammetry',
    extensions: ['Kairouan', 'Downloadable', 'Tanit XR'],
    license: 'CC BY-NC-SA 4.0',
    attribution: 'Tanit XR',
    accentColor: '#4da69c',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'zitouna-calligraphy-panel',
    title: 'Calligraphic Panel — Zitouna Mosque',
    subtitle: 'Carved marble epigraphic relief panel from Tunis',
    category: 'tunisia',
    sourceType: 'sketchfab',
    sketchfabUid: 'be2fbef35e164904aa73ed9a07b24179',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/marble-calligraphic-panel-zitouna-mosque-be2fbef35e164904aa73ed9a07b24179',
    faceCount: 12393,
    location: 'Al-Zitouna Mosque, Medina of Tunis',
    era: 'Islamic Tunisian Heritage',
    description:
      'Clean low-poly photogrammetry scan of a carved marble calligraphic relief panel inspired by the historic Al-Zitouna Mosque at the heart of the Medina of Tunis.',
    thumbnailFile: 'thumbnails/zitouna-calligraphy-panel.jpg',
    realWorldHeightM: 0.9,
    dimensionsLabel: '~120 × 10 × 90 cm',
    materialsSummary: 'Carved Marble · Low-Poly',
    extensions: ['Low-Poly Scan', 'Downloadable', 'CC BY'],
    license: 'CC BY 4.0',
    attribution: 'EunjeongYu / Tanit XR',
    accentColor: '#d9d1c5',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'sidi-bou-said-mashrabya',
    title: 'Mashrabiya — Sidi Bou Said',
    subtitle: 'Iconic Mediterranean blue lattice window bay',
    category: 'tunisia',
    sourceType: 'sketchfab',
    sketchfabUid: '575eeb3df32a4c4c9cc1f203a6c07745',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/mashrabya-sidi-bou-said-tunisia-575eeb3df32a4c4c9cc1f203a6c07745',
    faceCount: 133779,
    location: 'Sidi Bou Said, Tunis',
    era: 'Andalusian-Tunisian Revival',
    description:
      'Detailed architectural 3D model of a classic blue-painted wooden mashrabiya bay window overlooking the Gulf of Tunis in Sidi Bou Said.',
    thumbnailFile: 'thumbnails/sidi-bou-said-mashrabya.jpg',
    realWorldHeightM: 1.9,
    dimensionsLabel: '~135 × 55 × 190 cm',
    materialsSummary: 'Painted Wood · Wrought Iron',
    extensions: ['GLB / GLTF', 'Downloadable', 'CC BY'],
    license: 'CC BY 4.0',
    attribution: 'mohamedbose',
    accentColor: '#3a86d6',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },
  {
    id: 'sidi-bou-said-door',
    title: 'Blue Door — Sidi Bou Said',
    subtitle: 'Signature studded arched portal in cobalt blue',
    category: 'tunisia',
    sourceType: 'sketchfab',
    sketchfabUid: '50af01146c54464aa3665f2f20bc8917',
    sketchfabUrl:
      'https://sketchfab.com/3d-models/tunisian-door-blue-doors-of-sidi-bou-said-50af01146c54464aa3665f2f20bc8917',
    faceCount: 149427,
    location: 'Sidi Bou Said, Tunis',
    era: 'Traditional Coastal Heritage',
    description:
      'Iconic Tunisian arched blue door adorned with geometric black stud motifs representing cypresses, crescents, and protective symbols of Sidi Bou Said.',
    thumbnailFile: 'thumbnails/sidi-bou-said-door.jpg',
    realWorldHeightM: 2.2,
    dimensionsLabel: '~140 × 24 × 220 cm',
    materialsSummary: 'Cobalt Timber · Iron Studs',
    extensions: ['GLB / GLTF', 'Downloadable', 'CC BY'],
    license: 'CC BY 4.0',
    attribution: 'ahmedhafiene98',
    accentColor: '#2c75d4',
    hotspots: [],
    cameraPresets: DEFAULT_CAMERA_PRESETS
  },

  // =========================================================================
  // LOCAL WEBXR LAB — Bundled offline PBR GLB models with full AR/VR engine
  // =========================================================================
  {
    id: 'damaged-helmet',
    title: 'Aegis Mk-IV Helmet',
    subtitle: 'Bundled offline PBR · Full WebXR AR & VR test asset',
    category: 'pbr-lab',
    sourceType: 'local-glb',
    description:
      'High-fidelity metallic-roughness PBR study featuring weathering, carbon weave, baked AO, and emissive visor. Runs directly in our custom Three.js WebXR engine and iOS Quick Look.',
    modelFile: 'models/DamagedHelmet.glb',
    thumbnailFile: 'thumbnails/DamagedHelmet.png',
    fileSizeMB: 3.6,
    realWorldHeightM: 0.34,
    dimensionsLabel: '29 × 31 × 34 cm',
    materialsSummary: 'Titanium Alloy · Emissive Glass · Carbon',
    extensions: ['Offline GLB', 'WebXR AR/VR', 'Quick Look'],
    license: 'CC BY 4.0',
    attribution: 'Khronos Group / Blender Foundation',
    accentColor: '#e2a856',
    hotspots: [
      {
        id: 'visor',
        label: 'HUD Visor Array',
        detail: 'Low-roughness amber emissive glass calibrated for optical contrast in orbital glare.',
        normalizedPosition: [0.0, 0.08, 0.48],
        focusDirection: [0.2, 0.15, 1.0],
        focusDistance: 1.55
      },
      {
        id: 'crown',
        label: 'Scuffed Titanium Shell',
        detail: 'Layered metallic abrasion with edge wear driven by high-resolution roughness and normal maps.',
        normalizedPosition: [0.25, 0.42, 0.1],
        focusDirection: [0.7, 0.85, 0.4],
        focusDistance: 1.75
      },
      {
        id: 'intake',
        label: 'Thermal Intake Grille',
        detail: 'Recessed cooling manifold accented with baked cavity ambient occlusion for sharp silhouette depth.',
        normalizedPosition: [-0.36, -0.18, 0.28],
        focusDirection: [-0.95, -0.1, 0.75],
        focusDistance: 1.65
      }
    ],
    cameraPresets: {
      hero: [2.1, 1.25, 2.55],
      detail: [0.75, 0.9, 1.65],
      side: [3.0, 1.05, 0.25],
      top: [0.2, 3.1, 1.15]
    }
  },
  {
    id: 'sheen-chair',
    title: 'Atelier Velvet Lounge',
    subtitle: 'Bundled offline PBR · KHR_materials_sheen demo',
    category: 'pbr-lab',
    sourceType: 'local-glb',
    description:
      'Contemporary lounge seating showcasing physically accurate microfiber sheen paired with satin-finished solid hardwood joinery. Ready for offline WebXR AR placement at 1:1 scale.',
    modelFile: 'models/SheenChair.glb',
    thumbnailFile: 'thumbnails/SheenChair.jpg',
    fileSizeMB: 3.9,
    realWorldHeightM: 0.79,
    dimensionsLabel: '74 × 71 × 79 cm',
    materialsSummary: 'Velvet Microfiber · Brushed Ashwood',
    extensions: ['Offline GLB', 'WebXR AR/VR', 'Sheen'],
    license: 'CC BY 4.0',
    attribution: 'Wayfair LLC / Khronos Group',
    accentColor: '#d98a4e',
    hotspots: [
      {
        id: 'backrest',
        label: 'Microfiber Sheen',
        detail: 'Uses KHR_materials_sheen to simulate soft grazing-angle velvet highlights without specular blowouts.',
        normalizedPosition: [0.0, 0.25, -0.25],
        focusDirection: [0.45, 0.35, 0.9],
        focusDistance: 1.85
      },
      {
        id: 'seat',
        label: 'Ergonomic Cushion',
        detail: 'Double-density upholstery tailored with crisp piping and subtle surface weave normal detail.',
        normalizedPosition: [0.15, 0.02, 0.2],
        focusDirection: [0.65, 0.45, 0.75],
        focusDistance: 1.75
      },
      {
        id: 'frame',
        label: 'Solid Ashwood Legs',
        detail: 'Tapered hardwood base with warm satin roughness providing structural balance and tactile contrast.',
        normalizedPosition: [-0.32, -0.35, 0.25],
        focusDirection: [-0.85, -0.1, 0.7],
        focusDistance: 1.8
      }
    ],
    cameraPresets: {
      hero: [2.25, 1.3, 2.5],
      detail: [1.05, 1.05, 1.45],
      side: [3.1, 1.0, 0.1],
      top: [0.1, 3.25, 1.1]
    }
  },
  {
    id: 'materials-variants-shoe',
    title: 'Stride Knit Runner',
    subtitle: 'Bundled offline PBR · Live colorway variants',
    category: 'pbr-lab',
    sourceType: 'local-glb',
    description:
      'Athletic footwear engineered with KHR_materials_variants. Switch live between curated Beach, Midnight, and Street palettes inside WebXR and AR Quick Look.',
    modelFile: 'models/MaterialsVariantsShoe.glb',
    thumbnailFile: 'thumbnails/MaterialsVariantsShoe.jpg',
    fileSizeMB: 7.5,
    realWorldHeightM: 0.14,
    dimensionsLabel: '30 × 12 × 14 cm',
    materialsSummary: 'Woven Mesh · TPU Cage · EVA Midsole',
    extensions: ['Offline GLB', '3 Variants', 'WebXR AR/VR'],
    hasVariants: true,
    license: 'CC BY 4.0',
    attribution: 'Shopify / Khronos Group',
    accentColor: '#6ea8fe',
    defaultRotationY: -0.35,
    hotspots: [
      {
        id: 'upper',
        label: 'Engineered Knit Upper',
        detail: 'Breathable woven textile surface swapped cleanly across three material variants with zero geometry reload.',
        normalizedPosition: [0.05, 0.12, 0.15],
        focusDirection: [0.4, 0.35, 0.9],
        focusDistance: 1.75
      },
      {
        id: 'sole',
        label: 'Sculpted EVA Midsole',
        detail: 'Multi-plane cushioning geometry designed to catch directional studio key and rim reflections.',
        normalizedPosition: [-0.22, -0.3, 0.2],
        focusDirection: [-0.55, -0.05, 0.9],
        focusDistance: 1.75
      },
      {
        id: 'heel',
        label: 'Stabilizer Heel Counter',
        detail: 'Structured rear collar with matte-satin finish balancing the softer woven forefoot.',
        normalizedPosition: [-0.42, 0.14, 0.12],
        focusDirection: [-0.92, 0.25, 0.35],
        focusDistance: 1.8
      }
    ],
    cameraPresets: {
      hero: [2.1, 1.15, 2.5],
      detail: [0.9, 0.75, 1.65],
      side: [0.1, 0.85, 3.0],
      top: [0.1, 3.0, 0.85]
    }
  },
  {
    id: 'toy-car',
    title: 'Veloce GT Scale Model',
    subtitle: 'Bundled offline PBR · Clearcoat & glass transmission',
    category: 'pbr-lab',
    sourceType: 'local-glb',
    description:
      'Collector-grade miniature coupe combining automotive clearcoat paint, transmissive cockpit glazing, brushed alloy rims, and microfiber velvet interior trim.',
    modelFile: 'models/ToyCar.glb',
    thumbnailFile: 'thumbnails/ToyCar.jpg',
    fileSizeMB: 5.2,
    realWorldHeightM: 0.11,
    dimensionsLabel: '24 × 11 × 11 cm',
    materialsSummary: 'Clearcoat Paint · Optical Glass · Alloy',
    extensions: ['Offline GLB', 'Clearcoat', 'Transmission'],
    license: 'CC0 1.0',
    attribution: 'Eric Chadwick / Khronos Group',
    accentColor: '#c5cdd8',
    hotspots: [
      {
        id: 'bodywork',
        label: 'Automotive Clearcoat',
        detail: 'Dual-layer clearcoat reflection curve gives crisp studio light-panel streaks across the fenders.',
        normalizedPosition: [0.1, 0.1, 0.3],
        focusDirection: [0.65, 0.45, 0.75],
        focusDistance: 1.7
      },
      {
        id: 'canopy',
        label: 'Transmissive Glazing',
        detail: 'Physically refracted glass canopy revealing the sculpted interior cockpit and velvet sheen seats.',
        normalizedPosition: [0.0, 0.35, -0.05],
        focusDirection: [0.45, 0.65, 0.65],
        focusDistance: 1.6
      }
    ],
    cameraPresets: {
      hero: [2.25, 1.05, 2.35],
      detail: [0.95, 0.75, 1.5],
      side: [3.0, 0.85, 0.2],
      top: [0.0, 3.05, 0.9]
    }
  },
  {
    id: 'iridescent-dish',
    title: 'Prism Ceramic Vessel',
    subtitle: 'Bundled offline PBR · Iridescence & volume',
    category: 'pbr-lab',
    sourceType: 'local-glb',
    description:
      'Sculptural tabletop still-life demonstrating thin-film interference iridescence, real-time glass refraction, and internal volumetric attenuation.',
    modelFile: 'models/IridescentDishWithOlives.glb',
    thumbnailFile: 'thumbnails/IridescentDishWithOlives.jpg',
    fileSizeMB: 5.5,
    realWorldHeightM: 0.14,
    dimensionsLabel: '22 × 22 × 14 cm',
    materialsSummary: 'Iridescent Glaze · Borosilicate · Ceramic',
    extensions: ['Offline GLB', 'Iridescence', 'Volume'],
    license: 'CC BY 4.0',
    attribution: 'Wayfair LLC / Khronos Group',
    accentColor: '#98c4d8',
    hotspots: [],
    cameraPresets: {
      hero: [2.15, 1.45, 2.3],
      detail: [0.8, 1.1, 1.45],
      side: [3.0, 0.95, 0.0],
      top: [0.1, 3.2, 0.5]
    }
  },
  {
    id: 'lantern',
    title: 'Heritage Brass Lantern',
    subtitle: 'Bundled offline PBR · Weathered bronze luminaire',
    category: 'pbr-lab',
    sourceType: 'local-glb',
    description:
      'Detailed Victorian street luminaire pairing oxidized bronze metalwork, riveted structural arms, glass panes, and warm patina weathering.',
    modelFile: 'models/Lantern.glb',
    thumbnailFile: 'thumbnails/Lantern.jpg',
    fileSizeMB: 9.1,
    realWorldHeightM: 0.58,
    dimensionsLabel: '24 × 24 × 58 cm',
    materialsSummary: 'Weathered Brass · Beveled Glass · Iron',
    extensions: ['Offline GLB', 'WebXR AR/VR', 'Emissive'],
    license: 'CC0 1.0',
    attribution: 'Microsoft / Khronos Group',
    accentColor: '#d4a359',
    hotspots: [],
    cameraPresets: {
      hero: [2.1, 1.25, 2.6],
      detail: [0.85, 1.45, 1.55],
      side: [3.0, 1.15, 0.1],
      top: [0.15, 3.35, 1.15]
    }
  }
];

export const CATEGORIES = [
  { id: 'all', label: 'All Assets' },
  { id: 'carthage', label: 'Carthage' },
  { id: 'tunisia', label: 'Tunisia Heritage' },
  { id: 'pbr-lab', label: 'WebXR GLB Lab' }
] as const;

export function getAssetById(id: string): CatalogAsset | undefined {
  return CATALOG_ASSETS.find((asset) => asset.id === id);
}
