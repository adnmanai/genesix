import QRCode from 'qrcode';
import { CatalogAsset } from '../types';
import { getMapsUrl, resolveAssetUrl } from '../data/catalog';

export function getLegalBadge(license: string): {
  label: string;
  tone: 'commercial' | 'noncommercial' | 'embed';
  summary: string;
} {
  const lic = license.toLowerCase();
  if (lic.includes('cc by-nc')) {
    return {
      label: 'Éducatif / Non-commercial',
      tone: 'noncommercial',
      summary:
        'Réutilisation autorisée pour la recherche, la pédagogie et la médiation culturelle non lucrative, avec crédit obligatoire et partage à l’identique si SA.'
    };
  }
  if (lic.includes('cc by') || lic.includes('free standard')) {
    return {
      label: 'Usage commercial autorisé (avec crédit)',
      tone: 'commercial',
      summary:
        'Téléchargement, modification et intégration AR/VR autorisés — y compris à titre commercial — sous réserve de créditer l’auteur et la licence d’origine.'
    };
  }
  return {
    label: 'Consultation en ligne uniquement',
    tone: 'embed',
    summary:
      'Affichage interactif autorisé via l’iframe officielle Sketchfab. Le téléchargement ou l’usage commercial nécessite l’accord direct du créateur.'
  };
}

export class XRLaunchModal {
  private backdrop: HTMLDivElement;
  private isOpen = false;

  constructor() {
    this.backdrop = document.createElement('div');
    this.backdrop.className = 'xr-modal-backdrop';
    this.backdrop.setAttribute('aria-hidden', 'true');
    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) this.close();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
    document.body.appendChild(this.backdrop);
  }

  public async open(asset: CatalogAsset): Promise<void> {
    this.isOpen = true;
    const deepLink = `${window.location.origin}${window.location.pathname}#/asset/${asset.id}`;
    const thumbUrl = resolveAssetUrl(asset.thumbnailFile);
    const legal = getLegalBadge(asset.license);
    const mapsUrl = getMapsUrl(asset.coords.lat, asset.coords.lng);

    let qrDataUrl = '';
    try {
      qrDataUrl = await QRCode.toDataURL(deepLink, {
        width: 220,
        margin: 1,
        color: { dark: '#f4f3ef', light: '#00000000' }
      });
    } catch {
      qrDataUrl = '';
    }

    this.backdrop.innerHTML = `
      <div class="xr-modal" role="dialog" aria-modal="true" aria-labelledby="xr-modal-title">
        <div class="xr-modal-header">
          <div>
            <span class="eyebrow">${asset.region} · ${asset.era}</span>
            <h2 id="xr-modal-title">${asset.title}</h2>
            <p class="xr-modal-sub">${asset.currentLocation}</p>
          </div>
          <button class="icon-btn" id="xr-modal-close" aria-label="Fermer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="xr-modal-grid">
          <div class="xr-quicklook-stage">
            <div class="heritage-modal-preview">
              <img src="${thumbUrl}" alt="${asset.title}" />
              <div class="heritage-modal-badge">${asset.faceCount.toLocaleString('fr-FR')} polygones</div>
            </div>
            <div class="legal-box tone-${legal.tone}">
              <strong>${legal.label}</strong>
              <p>${legal.summary}</p>
            </div>
          </div>

          <div class="xr-options-panel">
            <div class="xr-option-block">
              <div class="xr-option-head">
                <span class="badge-dot ${asset.isDownloadable ? 'is-live' : ''}"></span>
                <strong>${asset.isDownloadable ? 'Téléchargement officiel (GLB / USDZ / OBJ)' : 'Archive interactive Sketchfab'}</strong>
              </div>
              <p>Auteur : <strong>${asset.attribution}</strong> · Licence : <strong>${asset.license}</strong></p>
              <a class="btn btn-primary btn-block" href="${asset.sketchfabUrl}" target="_blank" rel="noopener noreferrer">
                ${asset.isDownloadable ? 'Télécharger sur Sketchfab ↗' : 'Voir la source Sketchfab ↗'}
              </a>
            </div>

            <div class="xr-option-block">
              <div class="xr-option-head">
                <strong>Situation géographique &amp; référence</strong>
              </div>
              <p>Origine : ${asset.originPlace}</p>
              <div class="modal-link-row">
                <a class="btn btn-secondary btn-sm" href="${mapsUrl}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
                <a class="btn btn-secondary btn-sm" href="${asset.referenceUrl}" target="_blank" rel="noopener noreferrer">${asset.referenceLabel} ↗</a>
              </div>
            </div>

            <div class="xr-qr-block">
              ${qrDataUrl ? `<img src="${qrDataUrl}" alt="QR code pour ${asset.title}" class="xr-qr-img" />` : ''}
              <div>
                <strong>Ouvrir sur mobile / casque VR</strong>
                <p>Scannez ce QR code pour consulter la fiche 3D sur smartphone ou navigateur Quest.</p>
                <button class="btn-link" id="xr-copy-link">Copier le lien direct</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.backdrop.classList.add('is-open');
    this.backdrop.setAttribute('aria-hidden', 'false');

    this.backdrop.querySelector('#xr-modal-close')?.addEventListener('click', () => this.close());
    this.backdrop.querySelector('#xr-copy-link')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      try {
        await navigator.clipboard.writeText(deepLink);
        btn.textContent = 'Lien copié !';
        setTimeout(() => {
          btn.textContent = 'Copier le lien direct';
        }, 1800);
      } catch {
        btn.textContent = deepLink;
      }
    });
  }

  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.backdrop.classList.remove('is-open');
    this.backdrop.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      if (!this.isOpen) this.backdrop.innerHTML = '';
    }, 220);
  }
}
