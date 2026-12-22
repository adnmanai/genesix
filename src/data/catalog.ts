import { CatalogAsset } from '../types';

export function resolveAssetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${normalizedBase}${normalizedPath}`;
}

export const CATALOG_ASSETS: CatalogAsset[] = [
  {
    id: 'damaged-helmet',
    title: 'Aegis Mk-IV Helmet',
    subtitle: 'Battle-worn orbital flight headgear',
    category: 'tech',
    description:
      'High-fidelity metallic-roughness PBR study featuring hand-painted weathering, carbon composite weave, baked ambient occlusion, and an emissive HUD visor.',
    modelFile: 'models/DamagedHelmet.glb',
    thumbnailFile: 'thumbnails/DamagedHelmet.png',
    fileSizeMB: 3.6,
    realWorldHeightM: 0.34,
    dimensionsLabel: '29 × 31 × 34 cm',
    materialsSummary: 'Titanium Alloy · Emissive Glass · Carbon',
    extensions: ['PBR Metal/Rough', 'Emissive', 'AO Map', 'Normal Map'],
    featured: true,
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
    subtitle: 'Sculpted ashwood & mango velvet armchair',
    category: 'furniture',
    description:
      'Contemporary lounge seating showcasing physically accurate microfiber sheen across curved cushions paired with satin-finished solid hardwood joinery.',
    modelFile: 'models/SheenChair.glb',
    thumbnailFile: 'thumbnails/SheenChair.jpg',
    fileSizeMB: 3.9,
    realWorldHeightM: 0.79,
    dimensionsLabel: '74 × 71 × 79 cm',
    materialsSummary: 'Velvet Microfiber · Brushed Ashwood',
    extensions: ['KHR_materials_sheen', 'PBR Fabric', 'Real Scale'],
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
    subtitle: 'Interactive multi-colorway performance sneaker',
    category: 'fashion',
    description:
      'Athletic footwear engineered with the glTF KHR_materials_variants extension. Switch live between curated Beach, Midnight, and Street palettes inside 3D and XR.',
    modelFile: 'models/MaterialsVariantsShoe.glb',
    thumbnailFile: 'thumbnails/MaterialsVariantsShoe.jpg',
    fileSizeMB: 7.5,
    realWorldHeightM: 0.14,
    dimensionsLabel: '30 × 12 × 14 cm',
    materialsSummary: 'Woven Mesh · TPU Cage · EVA Midsole',
    extensions: ['KHR_materials_variants', '3 Colorways', 'PBR Knit'],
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
    subtitle: 'Clearcoat lacquer & glass transmission study',
    category: 'tech',
    description:
      'Collector-grade miniature coupe combining automotive clearcoat paint, transmissive cockpit glazing, brushed alloy rims, and microfiber velvet interior trim.',
    modelFile: 'models/ToyCar.glb',
    thumbnailFile: 'thumbnails/ToyCar.jpg',
    fileSizeMB: 5.2,
    realWorldHeightM: 0.11,
    dimensionsLabel: '24 × 11 × 11 cm',
    materialsSummary: 'Clearcoat Paint · Optical Glass · Alloy',
    extensions: ['Clearcoat', 'Transmission', 'Sheen', 'Specular'],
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
      },
      {
        id: 'wheels',
        label: 'Machined Alloy Rims',
        detail: 'High-metalness spoked wheels set against low-gloss rubber treads for realistic material contrast.',
        normalizedPosition: [-0.32, -0.25, 0.32],
        focusDirection: [-0.75, 0.05, 0.85],
        focusDistance: 1.7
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
    subtitle: 'Iridescent glaze & volumetric glass composition',
    category: 'art',
    description:
      'Sculptural tabletop still-life demonstrating thin-film interference iridescence, real-time glass refraction, and internal volumetric attenuation.',
    modelFile: 'models/IridescentDishWithOlives.glb',
    thumbnailFile: 'thumbnails/IridescentDishWithOlives.jpg',
    fileSizeMB: 5.5,
    realWorldHeightM: 0.14,
    dimensionsLabel: '22 × 22 × 14 cm',
    materialsSummary: 'Iridescent Glaze · Borosilicate · Ceramic',
    extensions: ['Iridescence', 'Transmission', 'Volume'],
    license: 'CC BY 4.0',
    attribution: 'Wayfair LLC / Khronos Group',
    accentColor: '#98c4d8',
    hotspots: [
      {
        id: 'rim',
        label: 'Thin-Film Iridescence',
        detail: 'View-dependent spectral interference shifts hues subtly as you orbit around the ceramic dish.',
        normalizedPosition: [0.35, 0.02, 0.22],
        focusDirection: [0.85, 0.5, 0.65],
        focusDistance: 1.75
      },
      {
        id: 'glass',
        label: 'Volumetric Glass',
        detail: 'Combines KHR_materials_transmission and volume thickness to bend background studio light.',
        normalizedPosition: [0.0, 0.25, 0.0],
        focusDirection: [0.45, 0.55, 0.8],
        focusDistance: 1.65
      }
    ],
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
    subtitle: 'Architectural weathered bronze luminaire',
    category: 'art',
    description:
      'Detailed Victorian street luminaire pairing oxidized bronze metalwork, riveted structural arms, glass panes, and warm patina weathering.',
    modelFile: 'models/Lantern.glb',
    thumbnailFile: 'thumbnails/Lantern.jpg',
    fileSizeMB: 9.1,
    realWorldHeightM: 0.58,
    dimensionsLabel: '24 × 24 × 58 cm',
    materialsSummary: 'Weathered Brass · Beveled Glass · Iron',
    extensions: ['PBR Metal/Rough', 'Normal Map', 'Emissive'],
    license: 'CC0 1.0',
    attribution: 'Microsoft / Khronos Group',
    accentColor: '#d4a359',
    hotspots: [
      {
        id: 'housing',
        label: 'Beveled Glass Chamber',
        detail: 'Multi-facet brass enclosure framed to capture crisp highlights across weathered vertical struts.',
        normalizedPosition: [0.0, 0.26, 0.15],
        focusDirection: [0.4, 0.35, 0.95],
        focusDistance: 1.8
      },
      {
        id: 'arm',
        label: 'Oxidized Brass Bracket',
        detail: 'Fine metallic roughness variation communicates aged bronze patina under gallery lighting.',
        normalizedPosition: [-0.28, -0.05, 0.1],
        focusDirection: [-0.9, 0.1, 0.6],
        focusDistance: 1.85
      }
    ],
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
  { id: 'tech', label: 'Tech' },
  { id: 'furniture', label: 'Furniture' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'art', label: 'Art & Decor' }
] as const;

export function getAssetById(id: string): CatalogAsset | undefined {
  return CATALOG_ASSETS.find((asset) => asset.id === id);
}
