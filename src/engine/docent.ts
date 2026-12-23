import { CatalogAsset } from '../types';
import { getLegalBadge } from './quicklook';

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

  public buildIntroScript(asset?: CatalogAsset | null): string {
    if (!asset) {
      return 'Bienvenue dans Genesix, le musée numérique 3D dédié au patrimoine de Carthage et de la Tunisie. Vous pouvez explorer nos monuments UNESCO, mosaïques du Bardo et artéfacts puniques, filtrer par région sur la carte, ou me poser une question à tout moment.';
    }
    const statusText =
      asset.conservationStatus === 'in-situ'
        ? `Il est toujours conservé sur place : ${asset.currentLocation}.`
        : asset.conservationStatus === 'museum'
          ? `Il est aujourd’hui conservé au ${asset.currentLocation}.`
          : `Il s’agit d’une archive ou reconstitution numérique.`;
    return `${asset.title}. ${asset.era}. ${asset.historicalContext} ${statusText}`;
  }

  public answerQuestion(question: string, asset?: CatalogAsset | null): string {
    const q = question.toLowerCase();

    if (!asset) {
      if (q.includes('licence') || q.includes('légal') || q.includes('droit') || q.includes('commercial')) {
        return 'Les modèles CC BY 4.0 sont téléchargeables et utilisables même à titre commercial avec crédit obligatoire. Les modèles CC BY-NC-SA (comme Tanit XR ou Hannibal) sont réservés aux projets éducatifs et non commerciaux. Les très grands scans (4 à 5 millions de polygones) sont consultables en ligne via l’intégration officielle Sketchfab.';
      }
      if (q.includes('carthage') || q.includes('punique') || q.includes('tanit')) {
        return 'Carthage réunit ici les stèles de Tanit du Tophet de Salammbô, les statues de la colline de Byrsa, les Villas romaines, le buste d’Hannibal Barca, Baal Hammon, la cuirasse de Ksour Essef et le navire punique de Marsala. Utilisez la recherche ou cliquez sur Carthage sur la carte pour tout afficher.';
      }
      if (q.includes('bardo') || q.includes('mosaïque') || q.includes('mosaique')) {
        return 'Nous présentons cinq mosaïques majeures conservées au Musée National du Bardo : Thésée et le Labyrinthe, Nicentius, le Triclinium d’El Jem, Sidi Ghrib et la mosaïque nilotique d’El Alia.';
      }
      return 'Je suis votre guide vocal patrimonial. Ouvrez n’importe quel monument pour écouter son histoire, savoir où il se trouve exactement (in situ ou en musée) et vérifier ses droits de réutilisation 3D.';
    }

    if (q.includes('où') || q.includes('ou ') || q.includes('musée') || q.includes('musee') || q.includes('lieu') || q.includes('trouv') || q.includes('carte') || q.includes('gps')) {
      return `Cette pièce provient de : ${asset.originPlace}. Aujourd’hui, elle se trouve ici : ${asset.currentLocation} (coordonnées ${asset.coords.lat.toFixed(3)} degrés Nord, ${asset.coords.lng.toFixed(3)} degrés Est). Vous pouvez ouvrir Google Maps directement depuis la fiche.`;
    }

    if (q.includes('licence') || q.includes('légal') || q.includes('legal') || q.includes('droit') || q.includes('télécharg') || q.includes('commercial') || q.includes('ar') || q.includes('vr')) {
      const legal = getLegalBadge(asset.license);
      const dl = asset.isDownloadable
        ? 'Le fichier 3D officiel est téléchargeable sur Sketchfab (GLB / USDZ / OBJ).'
        : 'Ce modèle est actuellement proposé en consultation interactive en ligne uniquement.';
      return `Licence : ${asset.license} (${legal.label}). ${legal.summary} ${dl}`;
    }

    if (q.includes('époque') || q.includes('epoque') || q.includes('date') || q.includes('quand') || q.includes('siècle') || q.includes('siecle')) {
      return `Cette œuvre est datée de : ${asset.era}. ${asset.subtitle}.`;
    }

    if (q.includes('détail') || q.includes('detail') || q.includes('taille') || q.includes('poly') || q.includes('matériau') || q.includes('materiau')) {
      return `Ce modèle compte ${asset.faceCount.toLocaleString('fr-FR')} polygones. Matériaux : ${asset.materialsSummary}. Échelle estimée : ${asset.dimensionsLabel}. Numérisation réalisée par ${asset.attribution}.`;
    }

    return `${asset.title} — ${asset.historicalContext} Souhaitez-vous connaître sa localisation exacte, son époque, ses détails techniques ou ses droits d’utilisation ?`;
  }
}
