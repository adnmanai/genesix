import { CatalogAsset } from '../types';
import { getMapsUrl, getSketchfabEmbedUrl } from '../data/catalog';
import { getLegalBadge } from '../engine/quicklook';

export interface ViewerPageCallbacks {
  onBack: () => void;
  onOpenSourceModal: (asset: CatalogAsset) => void;
  onOpenDocent: () => void;
}

export class ViewerPage {
  private root: HTMLElement;
  private asset: CatalogAsset;
  private callbacks: ViewerPageCallbacks;
  private inspectorOpen = true;

  constructor(root: HTMLElement, asset: CatalogAsset, callbacks: ViewerPageCallbacks) {
    this.root = root;
    this.asset = asset;
    this.callbacks = callbacks;
  }

  public mount(): void {
    const embedUrl = getSketchfabEmbedUrl(this.asset.sketchfabUid, true);
    const legal = getLegalBadge(this.asset.license);
    const mapsUrl = getMapsUrl(this.asset.coords.lat, this.asset.coords.lng);

    const statusLabel =
      this.asset.conservationStatus === 'in-situ'
        ? 'Conservé in situ'
        : this.asset.conservationStatus === 'museum'
          ? 'Conservé en musée'
          : 'Reconstitution / Archive';

    this.root.innerHTML = `
      <div class="viewer-shell">
        <iframe
          class="sketchfab-full-iframe"
          src="${embedUrl}"
          title="${this.asset.title}"
          allow="autoplay; fullscreen; xr-spatial-tracking"
          allowfullscreen
        ></iframe>

        <header class="viewer-topbar">
          <div class="viewer-top-left">
            <button class="icon-text-btn" id="viewer-back-btn" aria-label="Retour au catalogue">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
              <span>Catalogue</span>
            </button>
            <div class="viewer-asset-meta">
              <span class="viewer-cat">${this.asset.region} · ${statusLabel}</span>
              <h1 class="viewer-title">${this.asset.title}</h1>
            </div>
          </div>

          <div class="viewer-top-right">
            <button class="btn btn-secondary btn-sm" id="viewer-docent-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg>
              <span>Guide vocal</span>
            </button>
            <a
              class="btn btn-secondary btn-sm"
              href="${this.asset.sketchfabUrl}"
              target="_blank"
              rel="noopener noreferrer"
            >
              ${this.asset.isDownloadable ? 'Télécharger GLB ↗' : 'Page Sketchfab ↗'}
            </a>
            <button class="btn btn-primary btn-sm" id="viewer-ar-btn">
              Droits &amp; QR
            </button>
            <button class="icon-btn" id="viewer-inspector-toggle" aria-label="Afficher ou masquer la fiche historique">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
            </button>
          </div>
        </header>

        <aside class="inspector-drawer is-open" id="inspector-drawer" aria-hidden="false">
          <div class="inspector-head">
            <div>
              <span class="eyebrow">${statusLabel}</span>
              <h2>${this.asset.title}</h2>
            </div>
            <button class="icon-btn xs" id="inspector-close" aria-label="Fermer la fiche">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="inspector-content">
            <div class="inspector-section">
              <span class="inspector-label">Contexte historique</span>
              <p class="inspector-desc">${this.asset.historicalContext}</p>
            </div>

            <div class="inspector-section">
              <span class="inspector-label">Situation géographique</span>
              <div class="geo-detail-box">
                <div><small>Lieu de découverte / origine</small><strong>${this.asset.originPlace}</strong></div>
                <div><small>Localisation actuelle</small><strong>${this.asset.currentLocation}</strong></div>
                <div><small>Coordonnées GPS</small><span class="mono">${this.asset.coords.lat.toFixed(4)}°N, ${this.asset.coords.lng.toFixed(4)}°E</span></div>
              </div>
              <div class="modal-link-row">
                <a class="btn btn-secondary btn-sm" href="${mapsUrl}" target="_blank" rel="noopener noreferrer">Ouvrir la carte ↗</a>
                <a class="btn btn-secondary btn-sm" href="${this.asset.referenceUrl}" target="_blank" rel="noopener noreferrer">En savoir plus ↗</a>
              </div>
            </div>

            <div class="inspector-section">
              <span class="inspector-label">Fiche technique</span>
              <div class="telemetry-grid">
                <div class="telemetry-cell"><span class="mono">${this.asset.faceCount.toLocaleString('fr-FR')}</span><small>Polygones</small></div>
                <div class="telemetry-cell"><span>${this.asset.dimensionsLabel}</span><small>Échelle est.</small></div>
                <div class="telemetry-cell"><span>${this.asset.era}</span><small>Période</small></div>
                <div class="telemetry-cell"><span>${this.asset.attribution}</span><small>Auteur</small></div>
              </div>
            </div>

            <div class="inspector-section">
              <span class="inspector-label">Cadre légal &amp; licence</span>
              <div class="legal-box tone-${legal.tone}">
                <strong>${this.asset.license} — ${legal.label}</strong>
                <p>${legal.summary}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    `;

    this.root.querySelector('#viewer-back-btn')?.addEventListener('click', () => {
      this.callbacks.onBack();
    });
    this.root.querySelector('#viewer-docent-btn')?.addEventListener('click', () => {
      this.callbacks.onOpenDocent();
    });
    this.root.querySelector('#viewer-ar-btn')?.addEventListener('click', () => {
      this.callbacks.onOpenSourceModal(this.asset);
    });
    this.root.querySelector('#viewer-inspector-toggle')?.addEventListener('click', () => {
      this.setInspectorOpen(!this.inspectorOpen);
    });
    this.root.querySelector('#inspector-close')?.addEventListener('click', () => {
      this.setInspectorOpen(false);
    });
  }

  private setInspectorOpen(open: boolean): void {
    this.inspectorOpen = open;
    const drawer = this.root.querySelector<HTMLElement>('#inspector-drawer');
    drawer?.classList.toggle('is-open', open);
    drawer?.setAttribute('aria-hidden', String(!open));
  }

  public dispose(): void {
    // Rien à libérer
  }
}
