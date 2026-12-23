export type AssetCategory =
  | 'all'
  | 'monuments'
  | 'mosaics'
  | 'sculpture'
  | 'artifacts'
  | 'architecture';

export type AssetSourceType = 'local-glb' | 'sketchfab';

export type ConservationStatus = 'in-situ' | 'museum' | 'archive';

export interface GeoCoords {
  lat: number;
  lng: number;
}

export interface CatalogAsset {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<AssetCategory, 'all'>;
  sourceType: AssetSourceType;
  isDownloadable: boolean;
  description: string;
  historicalContext: string;
  /** Lieu exact de découverte / d'origine */
  originPlace: string;
  /** Lieu de conservation actuel (musée ou site archéologique) */
  currentLocation: string;
  conservationStatus: ConservationStatus;
  /** Coordonnées GPS du site d'origine / de conservation */
  coords: GeoCoords;
  /** Lien externe de contexte historique (Wikipédia, UNESCO, musée) */
  referenceUrl: string;
  referenceLabel: string;
  /** Identifiant Sketchfab */
  sketchfabUid: string;
  /** Page officielle Sketchfab (téléchargement / source) */
  sketchfabUrl: string;
  faceCount: number;
  era: string;
  region: string;
  thumbnailFile: string;
  realWorldHeightM: number;
  dimensionsLabel: string;
  materialsSummary: string;
  extensions: string[];
  featured?: boolean;
  license: string;
  attribution: string;
  accentColor: string;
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
