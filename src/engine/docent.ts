import { CatalogAsset } from '../types';
import { getLegalBadge } from './quicklook';

export type DocentMode = 'onsite' | 'deep';

export interface DocentCallbacks {
  onStateChange?: (speaking: boolean) => void;
}

export class HeritageDocentEngine {
  private callbacks: DocentCallbacks;
  private isSpeaking = false;

  constructor(callbacks: DocentCallbacks = {}) {
    this.callbacks = callbacks;
  }

  public get supported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public get speaking(): boolean {
    return this.isSpeaking;
  }

  private pickFrenchVoice(): SpeechSynthesisVoice | null {
    if (!this.supported) return null;
    const voices = window.speechSynthesis.getVoices();
    const frFR = voices.find((v) => v.lang.toLowerCase().startsWith('fr-fr'));
    const frAny = voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
    return frFR || frAny || null;
  }

  public speak(text: string): void {
    if (!this.supported) return;
    this.stop();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = 0.98;
    utterance.pitch = 1.0;

    const voice = this.pickFrenchVoice();
    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.callbacks.onStateChange?.(true);
    };
    utterance.onend = () => {
      this.isSpeaking = false;
      this.callbacks.onStateChange?.(false);
    };
    utterance.onerror = () => {
      this.isSpeaking = false;
      this.callbacks.onStateChange?.(false);
    };

    window.speechSynthesis.speak(utterance);
  }

  public stop(): void {
    if (!this.supported) return;
    window.speechSynthesis.cancel();
    this.isSpeaking = false;
    this.callbacks.onStateChange?.(false);
  }

  public buildIntroScript(asset?: CatalogAsset | null, mode: DocentMode = 'onsite'): string {
    if (!asset) {
      if (mode === 'onsite') {
        return 'Mode visite sur place actif. Activez le bouton Autour de moi pour afficher instantanément les monuments et artéfacts les plus proches de votre position GPS.';
      }
      return 'Bienvenue dans Genesix, votre musée numérique 3D dédié à Carthage et au patrimoine tunisien. Utilisez la frise chronologique pour voyager de l’époque punique jusqu’à l’architecture traditionnelle, ou activez le GPS pour découvrir les sites autour de vous.';
    }

    if (mode === 'onsite') {
      const place =
        asset.conservationStatus === 'in-situ'
          ? `Vous pouvez l’observer directement sur site à ${asset.region}.`
          : `Il est conservé au ${asset.currentLocation}.`;
      return `${asset.title}. ${asset.subtitle}. ${place} Conseil d’observation : regardez ses matériaux (${asset.materialsSummary}) et pivotez le modèle 3D pour comparer avec l’architecture réelle.`;
    }

    const statusText =
      asset.conservationStatus === 'in-situ'
        ? `Il est toujours conservé sur place : ${asset.currentLocation}.`
        : asset.conservationStatus === 'museum'
          ? `Il est aujourd’hui conservé au ${asset.currentLocation}.`
          : `Il s’agit d’une archive ou reconstitution numérique.`;

    return `${asset.title}. Période : ${asset.era}. Origine : ${asset.originPlace}. ${asset.historicalContext} ${statusText} Source de référence : ${asset.referenceLabel}.`;
  }

  public answerQuestion(
    question: string,
    asset?: CatalogAsset | null,
    mode: DocentMode = 'onsite'
  ): string {
    const q = question.toLowerCase();

    if (!asset) {
      if (q.includes('gps') || q.includes('proche') || q.includes('autour')) {
        return 'Cliquez sur « Autour de moi (GPS) » dans la barre de filtres ou sur la carte de Tunisie. L’application PWA calcule la distance exacte vers chaque site et trie le catalogue du plus proche au plus éloigné.';
      }
      if (q.includes('licence') || q.includes('légal') || q.includes('droit') || q.includes('commercial')) {
        return 'Les modèles CC BY 4.0 sont téléchargeables et utilisables même à titre commercial avec crédit obligatoire. Les modèles CC BY-NC-SA (Tanit XR, Hannibal) sont réservés aux projets éducatifs et culturels non lucratifs. Les scans de 4 à 5M polygones restent en consultation interactive officielle Sketchfab.';
      }
      if (q.includes('époque') || q.includes('temps') || q.includes('siècle')) {
        return 'La frise chronologique en haut du catalogue vous permet de filtrer en un clic : Carthage punique, Afrique romaine, Médiéval & islamique, ou Traditionnel & moderne.';
      }
      return this.buildIntroScript(null, mode);
    }

    if (q.includes('où') || q.includes('ou ') || q.includes('musée') || q.includes('musee') || q.includes('lieu') || q.includes('trouv') || q.includes('carte') || q.includes('gps')) {
      return `Origine : ${asset.originPlace}. Conservation actuelle : ${asset.currentLocation} (${asset.coords.lat.toFixed(3)}°N, ${asset.coords.lng.toFixed(3)}°E). Ouvrez Google Maps depuis la fiche pour l’itinéraire.`;
    }

    if (q.includes('licence') || q.includes('légal') || q.includes('legal') || q.includes('droit') || q.includes('télécharg') || q.includes('commercial')) {
      const legal = getLegalBadge(asset.license);
      const dl = asset.isDownloadable
        ? 'Fichier 3D officiel téléchargeable sur Sketchfab (GLB / USDZ / OBJ).'
        : 'Consultation interactive en ligne uniquement.';
      return `Licence : ${asset.license} (${legal.label}). ${legal.summary} ${dl}`;
    }

    if (q.includes('source') || q.includes('bibliograph') || q.includes('référence') || q.includes('reference')) {
      return `Référence principale : ${asset.referenceLabel}. Capture 3D réalisée par ${asset.attribution} (${asset.faceCount.toLocaleString('fr-FR')} polygones).`;
    }

    if (q.includes('époque') || q.includes('epoque') || q.includes('date') || q.includes('quand') || q.includes('siècle')) {
      return `Datation : ${asset.era}. ${asset.subtitle}.`;
    }

    if (q.includes('détail') || q.includes('detail') || q.includes('taille') || q.includes('poly') || q.includes('matériau')) {
      return `${asset.faceCount.toLocaleString('fr-FR')} polygones · Matériaux : ${asset.materialsSummary} · Échelle estimée : ${asset.dimensionsLabel}.`;
    }

    return this.buildIntroScript(asset, mode);
  }
}
