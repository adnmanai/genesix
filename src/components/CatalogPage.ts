import { AssetCategory, CatalogAsset } from '../types';
import {
  CATALOG_ASSETS,
  CATEGORIES,
  TUNISIA_SITE_PINS,
  getMapsUrl,
  getSketchfabEmbedUrl,
  resolveAssetUrl
} from '../data/catalog';
import { getLegalBadge } from '../engine/quicklook';

export interface CatalogPageCallbacks {
  onOpenAsset: (assetId: string) => void;
  onOpenSourceModal: (asset: CatalogAsset) => void;
  onOpenDocent: () => void;
}

function projectTunisiaPin(lat: number, lng: number): { x: number; y: number } {
  // Projection linéaire simple cadrée sur la Tunisie (lat 32.8..37.5, lng 7.3..11.6)
  const x = ((lng - 7.3) / (11.6 - 7.3)) * 220 + 25;
  const y = ((37.5 - lat) / (37.5 - 32.8)) * 260 + 20;
  return { x, y };
}

export class CatalogPage {
  private root: HTMLElement;
  private callbacks: CatalogPageCallbacks;
  private selectedCategory: AssetCategory = 'all';
  private selectedStatus: 'all' | 'in-situ' | 'museum' | 'downloadable' = 'all';
  private searchQuery = '';
  private sortBy: 'featured' | 'polygons' | 'title' = 'featured';
  private featuredAsset: CatalogAsset;
  private gridEl: HTMLElement | null = null;
  private countEl: HTMLElement | null = null;

  constructor(root: HTMLElement, callbacks: CatalogPageCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.featuredAsset = CATALOG_ASSETS.find((a) => a.featured) || CATALOG_ASSETS[0];
  }

  public mount(): void {
    const heroIds = ['el-jem-amphitheatre', 'dougga-roman-theatre', 'shield-ksour-essef'];
    const heroAssets = heroIds
      .map((id) => CATALOG_ASSETS.find((a) => a.id === id))
      .filter((a): a is CatalogAsset => Boolean(a));

    const downloadableCount = CATALOG_ASSETS.filter((a) => a.isDownloadable).length;
    const inSituCount = CATALOG_ASSETS.filter((a) => a.conservationStatus === 'in-situ').length;
    const museumCount = CATALOG_ASSETS.filter((a) => a.conservationStatus === 'museum').length;

    const mapPinsSvg = TUNISIA_SITE_PINS.map((pin) => {
      const { x, y } = projectTunisiaPin(pin.lat, pin.lng);
      return `
        <g class="map-pin" data-site-filter="${pin.filterQuery}" transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})" role="button" tabindex="0" aria-label="${pin.label}">
          <circle class="map-pin-halo" r="10" />
          <circle class="map-pin-dot" r="4.2" />
          <text class="map-pin-label" x="8" y="3">${pin.label}</text>
        </g>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="catalog-shell">
        <header class="site-header">
          <div class="header-inner">
            <a href="#/" class="brand-mark" aria-label="Genesix Patrimoine Tunisien 3D">
              <span class="brand-glyph" aria-hidden="true"></span>
              <span class="brand-name">GENESIX</span>
              <span class="brand-tag">PATRIMOINE 3D</span>
            </a>

            <div class="header-search-wrap">
              <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input
                type="search"
                id="catalog-search"
                class="search-input"
                placeholder="Rechercher Carthage, El Jem, Bardo, Dougga..."
                aria-label="Rechercher un monument ou un artéfact"
              />
            </div>

            <div class="header-status-group">
              <span class="cap-pill is-ready">
                <span class="cap-dot"></span>
                ${CATALOG_ASSETS.length} pièces documentées
              </span>
              <span class="net-pill" id="pwa-status">
                <span class="net-dot"></span>
                <span id="pwa-status-text">${navigator.onLine ? 'En ligne' : 'Hors ligne'}</span>
              </span>
            </div>
          </div>
        </header>

        <main>
          <section class="hero-section">
            <div class="hero-copy">
              <div class="hero-eyebrow">
                <span class="eyebrow-line"></span>
                <span>Musée numérique · Carthage &amp; Tunisie</span>
              </div>
              <h1 class="hero-title">
                Le patrimoine tunisien<br />
                exploré en 3D &amp; XR.
              </h1>
              <p class="hero-desc">
                Une collection exclusivement dédiée à <strong>Carthage</strong> et à la
                <strong>Tunisie</strong> : monuments UNESCO, mosaïques du Bardo, sculptures de
                Byrsa, artéfacts puniques et architecture traditionnelle — classés par typologie,
                avec provenance géographique, statut muséal et cadre légal d’utilisation.
              </p>

              <div class="hero-actions">
                <button class="btn btn-primary" id="hero-inspect-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>
                  Ouvrir la fiche 3D
                </button>
                <button class="btn btn-secondary" id="hero-docent-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg>
                  Visite guidée audio
                </button>
                <a class="btn btn-secondary" href="#guide-legal">
                  Guide des licences
                </a>
              </div>

              <div class="hero-meta-bar">
                <div class="meta-cell">
                  <span class="meta-label">Pièce à la une</span>
                  <span class="meta-value" id="hero-asset-title">${this.featuredAsset.title}</span>
                </div>
                <div class="meta-cell">
                  <span class="meta-label">Localisation</span>
                  <span class="meta-value" id="hero-asset-origin">${this.featuredAsset.currentLocation}</span>
                </div>
                <div class="meta-cell">
                  <span class="meta-label">Inventaire</span>
                  <span class="meta-value mono">${inSituCount} in situ · ${museumCount} musée · ${downloadableCount} libres</span>
                </div>
              </div>
            </div>

            <div class="hero-stage-card">
              <div class="hero-stage-canvas" id="hero-canvas-host" aria-label="Aperçu 3D interactif"></div>
              <div class="hero-stage-badge">
                <span class="live-dot"></span>
                <span>Scan 3D interactif · Glisser pour pivoter</span>
              </div>
              <div class="hero-switcher" role="tablist" aria-label="Choisir le monument affiché">
                ${heroAssets
                  .map(
                    (asset, idx) => `
                  <button
                    class="hero-switch-btn ${idx === 0 ? 'is-active' : ''}"
                    data-hero-asset="${asset.id}"
                    role="tab"
                    aria-selected="${idx === 0 ? 'true' : 'false'}"
                  >
                    <span class="switch-swatch" style="background:${asset.accentColor}"></span>
                    <span>${
                      asset.id === 'el-jem-amphitheatre'
                        ? 'El Jem (4,9M)'
                        : asset.id === 'dougga-roman-theatre'
                          ? 'Dougga (1,5M)'
                          : 'Ksour Essef'
                    }</span>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>
          </section>

          <section class="catalog-section" id="catalog">
            <div class="section-header">
              <div>
                <span class="eyebrow">Classification par type de monument</span>
                <h2 class="section-title">Inventaire patrimonial 3D</h2>
              </div>
              <div class="section-count mono" id="catalog-count"></div>
            </div>

            <div class="filter-toolbar">
              <div class="category-pills" role="tablist" aria-label="Filtrer par type">
                ${CATEGORIES.map(
                  (cat) => `
                  <button
                    class="filter-pill ${cat.id === this.selectedCategory ? 'is-active' : ''}"
                    data-category="${cat.id}"
                    role="tab"
                    aria-selected="${cat.id === this.selectedCategory ? 'true' : 'false'}"
                  >
                    ${cat.label}
                  </button>`
                ).join('')}
              </div>

              <div class="toolbar-right">
                <select id="status-filter" class="sort-select" aria-label="Filtrer par conservation ou licence">
                  <option value="all">Tous statuts</option>
                  <option value="in-situ">In situ (sur site)</option>
                  <option value="museum">En musée</option>
                  <option value="downloadable">Téléchargeables</option>
                </select>
                <select id="catalog-sort" class="sort-select" aria-label="Trier les œuvres">
                  <option value="featured">Sélection</option>
                  <option value="polygons">Détail (polygones)</option>
                  <option value="title">Titre (A–Z)</option>
                </select>
              </div>
            </div>

            <div class="asset-grid" id="asset-grid"></div>
          </section>

          <section class="geo-section" id="carte-sites">
            <div class="section-header">
              <div>
                <span class="eyebrow">Géolocalisation des découvertes</span>
                <h2 class="section-title">Carte des sites en Tunisie</h2>
              </div>
            </div>

            <div class="geo-grid">
              <div class="tunisia-map-card">
                <svg viewBox="0 0 280 300" class="tunisia-map-svg" aria-label="Carte interactive des sites archéologiques de Tunisie">
                  <defs>
                    <radialGradient id="mapGlow" cx="55%" cy="35%" r="60%">
                      <stop offset="0%" stop-color="rgba(226,168,86,0.18)" />
                      <stop offset="100%" stop-color="rgba(226,168,86,0)" />
                    </radialGradient>
                  </defs>
                  <rect width="280" height="300" fill="url(#mapGlow)" rx="12" />
                  <!-- Silhouette stylisée de la Tunisie -->
                  <path
                    class="tunisia-outline"
                    d="M112,24 L152,22 L176,34 L182,58 L204,70 L206,96 L194,116 L206,138 L220,164 L214,188 L192,202 L198,224 L188,248 L156,282 L124,284 L96,264 L78,236 L58,204 L52,168 L64,132 L72,96 L64,62 L82,38 Z"
                  />
                  ${mapPinsSvg}
                </svg>
                <p class="map-caption">Cliquez sur un site pour filtrer instantanément les modèles 3D correspondants.</p>
              </div>

              <div class="site-list-panel">
                <h3>Sites et musées référencés</h3>
                <div class="site-chips-grid">
                  ${TUNISIA_SITE_PINS.map(
                    (pin) => `
                    <button class="site-card-btn" data-site-filter="${pin.filterQuery}">
                      <div>
                        <strong>${pin.label}</strong>
                        <small>${pin.region}</small>
                      </div>
                      <span class="site-gps mono">${pin.lat.toFixed(2)}°N, ${pin.lng.toFixed(2)}°E</span>
                    </button>`
                  ).join('')}
                </div>
              </div>
            </div>
          </section>

          <section class="tech-section" id="guide-legal">
            <div class="section-header">
              <div>
                <span class="eyebrow">Droits d’auteur &amp; bonnes pratiques</span>
                <h2 class="section-title">Comment utiliser légalement ces modèles 3D</h2>
              </div>
            </div>

            <div class="tech-grid">
              <article class="tech-card">
                <div class="tech-index mono">CC BY 4.0</div>
                <h3>Réutilisation libre &amp; commerciale</h3>
                <p>
                  Vous pouvez télécharger le GLB/OBJ, le modifier et l’intégrer dans une application
                  AR/VR commerciale ou touristique, <strong>à condition de créditer l’auteur</strong>
                  et de mentionner la licence Creative Commons Attribution.
                </p>
                <div class="tech-tags">
                  <span class="tag-ok">Usage commercial OK</span>
                  <span>Crédit obligatoire</span>
                </div>
              </article>

              <article class="tech-card">
                <div class="tech-index mono">CC BY-NC-SA 4.0</div>
                <h3>Éducation, recherche &amp; musées</h3>
                <p>
                  Valable pour la majorité des scans <strong>Tanit XR</strong> et du buste
                  d’<strong>Hannibal</strong> : usage gratuit pour projets culturels, pédagogiques ou
                  expositions non lucratives. Toute exploitation commerciale demande une autorisation.
                </p>
                <div class="tech-tags">
                  <span class="tag-warn">Non-commercial</span>
                  <span>Partage à l’identique</span>
                </div>
              </article>

              <article class="tech-card">
                <div class="tech-index mono">EMBED ONLY</div>
                <h3>Consultation interactive seule</h3>
                <p>
                  Les relevés 4M–5M polygones (<strong>El Jem</strong>, <strong>Dougga</strong>,
                  <strong>Ksour Essef</strong>, <strong>Bardo</strong>) sont affichables via
                  l’iframe officielle Sketchfab. Pour un export AR/VR hors ligne, contactez le
                  créateur (et l’INP pour tout usage patrimonial officiel en Tunisie).
                </p>
                <div class="tech-tags">
                  <span class="tag-muted">Sans redistribution</span>
                  <a href="https://openheritage3d.org" target="_blank" rel="noopener noreferrer">OpenHeritage3D ↗</a>
                </div>
              </article>
            </div>
          </section>
        </main>

        <footer class="site-footer">
          <div class="footer-inner">
            <div class="footer-brand">
              <span class="brand-glyph small" aria-hidden="true"></span>
              <span>GENESIX · PATRIMOINE 3D</span>
            </div>
            <p class="footer-note">
              Archives publiques de Carthage &amp; Tunisie (Tanit XR, aerial-cam, Goldenmadina,
              juanbrualla, ThomasNicodeme, emilyrose, British Museum / artfletch, USF Access 3D).
            </p>
          </div>
        </footer>
      </div>
    `;

    this.gridEl = this.root.querySelector('#asset-grid');
    this.countEl = this.root.querySelector('#catalog-count');

    this.bindEvents();
    this.renderGrid();
    this.loadHeroAsset(this.featuredAsset);
  }

  private loadHeroAsset(asset: CatalogAsset): void {
    const host = this.root.querySelector<HTMLElement>('#hero-canvas-host');
    if (!host) return;
    host.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.src = getSketchfabEmbedUrl(asset.sketchfabUid, true);
    iframe.title = asset.title;
    iframe.className = 'hero-embed-frame';
    iframe.setAttribute('allow', 'autoplay; fullscreen; xr-spatial-tracking');
    iframe.setAttribute('allowfullscreen', 'true');
    host.appendChild(iframe);
  }

  private bindEvents(): void {
    const searchInput = this.root.querySelector<HTMLInputElement>('#catalog-search');
    searchInput?.addEventListener('input', (e) => {
      this.searchQuery = (e.target as HTMLInputElement).value.trim().toLowerCase();
      this.renderGrid();
    });

    this.root.querySelector<HTMLSelectElement>('#status-filter')?.addEventListener('change', (e) => {
      this.selectedStatus = (e.target as HTMLSelectElement).value as
        | 'all'
        | 'in-situ'
        | 'museum'
        | 'downloadable';
      this.renderGrid();
    });

    this.root.querySelector<HTMLSelectElement>('#catalog-sort')?.addEventListener('change', (e) => {
      this.sortBy = (e.target as HTMLSelectElement).value as 'featured' | 'polygons' | 'title';
      this.renderGrid();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.category as AssetCategory;
        this.selectedCategory = category;
        this.root.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((b) => {
          const active = b.dataset.category === category;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        this.renderGrid();
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-site-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        const query = el.dataset.siteFilter || '';
        this.searchQuery = query.toLowerCase();
        this.selectedCategory = 'all';
        if (searchInput) searchInput.value = query;
        this.root.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.category === 'all');
        });
        this.renderGrid();
        this.root.querySelector('#catalog')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    this.root.querySelector('#hero-inspect-btn')?.addEventListener('click', () => {
      this.callbacks.onOpenAsset(this.featuredAsset.id);
    });
    this.root.querySelector('#hero-docent-btn')?.addEventListener('click', () => {
      this.callbacks.onOpenDocent();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-hero-asset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.heroAsset;
        const asset = CATALOG_ASSETS.find((a) => a.id === id);
        if (!asset || asset.id === this.featuredAsset.id) return;
        this.featuredAsset = asset;

        this.root.querySelectorAll<HTMLButtonElement>('[data-hero-asset]').forEach((b) => {
          const active = b.dataset.heroAsset === id;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });

        const titleEl = this.root.querySelector('#hero-asset-title');
        const originEl = this.root.querySelector('#hero-asset-origin');
        if (titleEl) titleEl.textContent = asset.title;
        if (originEl) originEl.textContent = asset.currentLocation;

        this.loadHeroAsset(asset);
      });
    });
  }

  private getFilteredAssets(): CatalogAsset[] {
    let list = CATALOG_ASSETS.filter((asset) => {
      if (this.selectedCategory !== 'all' && asset.category !== this.selectedCategory) return false;
      if (this.selectedStatus === 'in-situ' && asset.conservationStatus !== 'in-situ') return false;
      if (this.selectedStatus === 'museum' && asset.conservationStatus !== 'museum') return false;
      if (this.selectedStatus === 'downloadable' && !asset.isDownloadable) return false;
      if (!this.searchQuery) return true;
      const haystack = [
        asset.title,
        asset.subtitle,
        asset.region,
        asset.era,
        asset.originPlace,
        asset.currentLocation,
        asset.attribution,
        asset.description,
        asset.historicalContext
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(this.searchQuery);
    });

    if (this.sortBy === 'polygons') {
      list = [...list].sort((a, b) => b.faceCount - a.faceCount);
    } else if (this.sortBy === 'title') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title, 'fr'));
    }

    return list;
  }

  private renderGrid(): void {
    if (!this.gridEl || !this.countEl) return;
    const assets = this.getFilteredAssets();
    this.countEl.textContent = `${assets.length} ${assets.length > 1 ? 'œuvres' : 'œuvre'}`;

    if (assets.length === 0) {
      this.gridEl.innerHTML = `
        <div class="empty-state">
          <p>Aucune pièce ne correspond à « <strong>${this.searchQuery}</strong> ».</p>
          <button class="btn btn-secondary" id="reset-filters-btn">Réinitialiser les filtres</button>
        </div>
      `;
      this.gridEl.querySelector('#reset-filters-btn')?.addEventListener('click', () => {
        this.selectedCategory = 'all';
        this.selectedStatus = 'all';
        this.searchQuery = '';
        const input = this.root.querySelector<HTMLInputElement>('#catalog-search');
        const statusSel = this.root.querySelector<HTMLSelectElement>('#status-filter');
        if (input) input.value = '';
        if (statusSel) statusSel.value = 'all';
        this.root.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.category === 'all');
        });
        this.renderGrid();
      });
      return;
    }

    this.gridEl.innerHTML = assets
      .map((asset) => {
        const polyText =
          asset.faceCount >= 1_000_000
            ? `${(asset.faceCount / 1_000_000).toFixed(1)}M poly`
            : `${Math.round(asset.faceCount / 1000)}k poly`;

        const statusLabel =
          asset.conservationStatus === 'in-situ'
            ? 'In situ'
            : asset.conservationStatus === 'museum'
              ? 'Musée'
              : 'Archive';

        const legal = getLegalBadge(asset.license);

        return `
      <article class="asset-card" data-open-asset="${asset.id}">
        <div class="asset-media">
          <img
            src="${resolveAssetUrl(asset.thumbnailFile)}"
            alt="${asset.title}"
            class="asset-thumb"
            loading="lazy"
          />
          <div class="asset-media-scrim"></div>
          <div class="asset-media-top">
            <span class="cat-badge">${statusLabel}</span>
            <div class="xr-badges">
              <span class="mini-badge tone-${legal.tone}">${asset.isDownloadable ? 'Libre DL' : 'Embed'}</span>
            </div>
          </div>
          <button class="card-quick-ar" data-source-modal="${asset.id}" aria-label="Source et licence de ${asset.title}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
            Fiche &amp; droits
          </button>
        </div>

        <div class="asset-body">
          <div class="asset-title-row">
            <h3 class="asset-title">${asset.title}</h3>
            <span class="asset-size mono">${polyText}</span>
          </div>
          <p class="asset-subtitle">${asset.subtitle}</p>
          <div class="asset-specs">
            <span class="geo-inline">📍 ${asset.region}</span>
            <span>·</span>
            <span>${asset.era}</span>
          </div>
          <div class="asset-ext-row">
            <span class="ext-chip">${asset.license}</span>
            <a class="ext-chip map-chip" href="${getMapsUrl(asset.coords.lat, asset.coords.lng)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Carte ↗</a>
          </div>
        </div>
      </article>`;
      })
      .join('');

    this.gridEl.querySelectorAll<HTMLElement>('[data-open-asset]').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.closest('[data-source-modal]') || target.closest('a')) return;
        const id = card.dataset.openAsset;
        if (id) this.callbacks.onOpenAsset(id);
      });
    });

    this.gridEl.querySelectorAll<HTMLButtonElement>('[data-source-modal]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.sourceModal;
        const asset = CATALOG_ASSETS.find((a) => a.id === id);
        if (asset) this.callbacks.onOpenSourceModal(asset);
      });
    });
  }

  public dispose(): void {
    // Rien à libérer côté WebGL
  }
}
