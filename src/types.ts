export type AssetCategory = 'all' | 'carthage' | 'tunisia' | 'pbr-lab';

export type AssetSourceType = 'local-glb' | 'sketchfab';

export type LightingPresetId = 'studio' | 'showroom' | 'gallery' | 'nocturne';

export interface LightingPreset {
  id: LightingPresetId;
  label: string;
  description: string;
  background: number;
  fogColor: number;
  fogDensity: number;
  exposure: number;
  envIntensity: number;
  keyColor: number;
  keyIntensity: number;
  keyPosition: [number, number, number];
  fillColor: number;
  fillIntensity: number;
  fillPosition: [number, number, number];
  rimColor: number;
  rimIntensity: number;
  rimPosition: [number, number, number];
  ambientColor: number;
  ambientIntensity: number;
  pedestalColor: number;
  pedestalRoughness: number;
  ringColor: number;
  ringOpacity: number;
}

export interface HotspotDef {
  id: string;
  label: string;
  detail: string;
  /** Normalized position relative to model bounding box center: [-0.5..0.5] per axis */
  normalizedPosition: [number, number, number];
  /** Camera offset direction when focused */
  focusDirection: [number, number, number];
  focusDistance?: number;
}

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface CatalogAsset {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<AssetCategory, 'all'>;
  sourceType: AssetSourceType;
  description: string;
  /** Local bundled GLB path (for sourceType === 'local-glb') */
  modelFile?: string;
  /** Sketchfab model UID (for sourceType === 'sketchfab') */
  sketchfabUid?: string;
  /** Official Sketchfab viewer/download page URL */
  sketchfabUrl?: string;
  /** Photogrammetry face count (for Sketchfab heritage scans) */
  faceCount?: number;
  /** Historical location / museum */
  location?: string;
  /** Historical era */
  era?: string;
  thumbnailFile: string;
  fileSizeMB?: number;
  /** Real-world height in meters for AR 1:1 placement */
  realWorldHeightM: number;
  dimensionsLabel: string;
  materialsSummary: string;
  extensions: string[];
  hasVariants?: boolean;
  featured?: boolean;
  license: string;
  attribution: string;
  accentColor: string;
  defaultRotationY?: number;
  hotspots: HotspotDef[];
  cameraPresets: {
    hero: [number, number, number];
    detail: [number, number, number];
    side: [number, number, number];
    top: [number, number, number];
  };
}

export interface ModelStats {
  triangles: number;
  vertices: number;
  meshes: number;
  materials: number;
  textures: number;
  widthM: number;
  heightM: number;
  depthM: number;
  pbrFeatures: string[];
  variants: string[];
  activeVariant: string | null;
}

export interface XRCapabilities {
  webXRSupported: boolean;
  arSupported: boolean;
  vrSupported: boolean;
  handTrackingLikely: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isQuest: boolean;
  isMobile: boolean;
  iosQuickLookSupported: boolean;
  secureContext: boolean;
}
