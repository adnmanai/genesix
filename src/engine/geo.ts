export type TimePeriodId = 'all' | 'punic' | 'roman' | 'medieval' | 'modern';

export interface TimePeriodMeta {
  id: TimePeriodId;
  label: string;
  range: string;
}

export const TIME_PERIODS: TimePeriodMeta[] = [
  { id: 'all', label: 'Toutes époques', range: 'IXe av. – XXe s.' },
  { id: 'punic', label: 'Carthage punique', range: 'IXe – IIe s. av. J.-C.' },
  { id: 'roman', label: 'Afrique romaine', range: 'Ier – Ve s. apr. J.-C.' },
  { id: 'medieval', label: 'Médiéval & islamique', range: 'VIIe – XVIe s.' },
  { id: 'modern', label: 'Traditionnel & moderne', range: 'XVIIe – XXe s.' }
];

/** Classifie automatiquement chaque pièce selon son champ `era` */
export function detectTimePeriod(era: string): Exclude<TimePeriodId, 'all'> {
  const e = era.toLowerCase();
  if (e.includes('punique') || e.includes('numido')) return 'punic';
  if (
    e.includes('romain') ||
    e.includes('empire') ||
    e.includes('antiquité') ||
    e.includes('tardive')
  ) {
    return 'roman';
  }
  if (
    e.includes('aghlabide') ||
    e.includes('fatimide') ||
    e.includes('hafside') ||
    e.includes('islamique') ||
    e.includes('xive')
  ) {
    return 'medieval';
  }
  return 'modern';
}

/** Distance exacte en km entre deux points GPS (formule de Haversine) */
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}
