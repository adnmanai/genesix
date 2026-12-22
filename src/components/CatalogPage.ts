import { AssetCategory, CatalogAsset, XRCapabilities } from '../types';
import { CATALOG_ASSETS, CATEGORIES, resolveAssetUrl } from '../data/catalog';
import { SpatialViewerEngine } from '../engine/viewer';
import { getCapabilitySummaryLabel } from '../engine/capabilities';

export interface CatalogPageCallbacks {
  onOpenAsset: (assetId: string) => void;
  onQuickAR: (asset: CatalogAsset) => void;
}

export class CatalogPage {
  private root: HTMLElement;
  private callbacks: CatalogPageCallbacks;
  private caps: XRCapabilities;
  private heroViewer: SpatialViewerEngine | null = null;
  private selectedCategory: AssetCategory = 'all';
  private searchQuery = '';
  private sortBy: 'featured' | 'title' | 'size' = 'featured';
  private featuredAsset: CatalogAsset;
  private gridEl: HTMLElement | null = null;
  private countEl: HTMLElement | null = null;

  constructor(root: HTMLElement, caps: XRCapabilities, callbacks: CatalogPageCallbacks) {
    this.root = root;
    this.caps = caps;
    this.callbacks = callbacks;
    this.featuredAsset = CATALOG_ASSETS.find((a) => a.featured) || CATALOG_ASSETS[0];
  }

  public mount(): void {
    const capLabel = getCapabilitySummaryLabel(this.caps);
    const heroQuickSwitchAssets = CATALOG_ASSETS.slice(0, 3);

    this.root.innerHTML = `
      <div class="catalog-shell">
        <header class="site-header">
          <div class="header-inner">
            <a href="#/" class="brand-mark" aria-label="Genesix 3D Catalog">
              <span class="brand-glyph" aria-hidden="true"></span>
              <span class="brand-name">GENESIX</span>
              <span class="brand-tag">SPATIAL</span>
            </a>

            <div class="header-search-wrap">
              <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input
                type="search"
                id="catalog-search"
                class="search-input"
                placeholder="Search assets, materials, PBR..."
                aria-label="Search 3D assets"
              />
            </div>

            <div class="header-status-group">
              <span class="cap-pill ${this.caps.arSupported || this.caps.vrSupported ? 'is-ready' : ''}">
                <span class="cap-dot"></span>
                ${capLabel}
              </span>
              <span class="net-pill" id="pwa-status">
                <span class="net-dot"></span>
                <span id="pwa-status-text">${navigator.onLine ? 'Online' : 'Offline'}</span>
              </span>
            </div>
          </div>
        </header>

        <main>
          <section class="hero-section">
            <div class="hero-copy">
              <div class="hero-eyebrow">
                <span class="eyebrow-line"></span>
                <span>Curated 3D · WebXR · Quick Look</span>
              </div>
              <h1 class="hero-title">
                Inspect every surface.<br />
                Place it in your room.
              </h1>
              <p class="hero-desc">
                A high-craft spatial catalog of physically based glTF assets engineered for desktop
                inspection, iOS AR Quick Look, Android WebXR hit-testing, and Meta Quest VR showrooms.
              </p>

              <div class="hero-actions">
                <button class="btn btn-primary" id="hero-inspect-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>
                  Inspect in 3D
                </button>
                <button class="btn btn-secondary" id="hero-ar-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 8v8M8 12h8"/></svg>
                  View in AR / VR
                </button>
              </div>

              <div class="hero-meta-bar">
                <div class="meta-cell">
                  <span class="meta-label">Featured</span>
                  <span class="meta-value" id="hero-asset-title">${this.featuredAsset.title}</span>
                </div>
                <div class="meta-cell">
                  <span class="meta-label">Scale</span>
                  <span class="meta-value mono" id="hero-asset-dim">${this.featuredAsset.dimensionsLabel}</span>
                </div>
                <div class="meta-cell">
                  <span class="meta-label">Catalog</span>
                  <span class="meta-value mono">${CATALOG_ASSETS.length} GLB Assets</span>
                </div>
              </div>
            </div>

            <div class="hero-stage-card">
              <div class="hero-stage-canvas" id="hero-canvas-host" aria-label="Interactive 3D hero preview"></div>
              <div class="hero-stage-loading" id="hero-stage-loading">
                <div class="progress-track"><div class="progress-fill" id="hero-progress-fill"></div></div>
                <span id="hero-progress-text">Loading PBR stage...</span>
              </div>
              <div class="hero-stage-badge">
                <span class="live-dot"></span>
                <span>Live WebGL · Drag to orbit</span>
              </div>
              <div class="hero-switcher" role="tablist" aria-label="Preview featured asset">
                ${heroQuickSwitchAssets
                  .map(
                    (asset, idx) => `
                  <button
                    class="hero-switch-btn ${idx === 0 ? 'is-active' : ''}"
                    data-hero-asset="${asset.id}"
                    role="tab"
                    aria-selected="${idx === 0 ? 'true' : 'false'}"
                  >
                    <span class="switch-swatch" style="background:${asset.accentColor}"></span>
                    <span>${asset.title.split(' ')[0]}</span>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>
          </section>

          <section class="catalog-section" id="catalog">
            <div class="section-header">
              <div>
                <span class="eyebrow">Asset Library</span>
                <h2 class="section-title">Curated Showcase</h2>
              </div>
              <div class="section-count mono" id="catalog-count"></div>
            </div>

            <div class="filter-toolbar">
              <div class="category-pills" role="tablist" aria-label="Filter by category">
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

              <label class="sort-control">
                <span class="sort-label">Sort</span>
                <select id="catalog-sort" class="sort-select" aria-label="Sort assets">
                  <option value="featured">Featured</option>
                  <option value="title">Title (A–Z)</option>
                  <option value="size">File Size</option>
                </select>
              </label>
            </div>

            <div class="asset-grid" id="asset-grid"></div>
          </section>

          <section class="tech-section">
            <div class="section-header">
              <div>
                <span class="eyebrow">Architecture</span>
                <h2 class="section-title">Built for every spatial surface</h2>
              </div>
            </div>

            <div class="tech-grid">
              <article class="tech-card">
                <div class="tech-index mono">01</div>
                <h3>Procedural HDR PBR Studio</h3>
                <p>
                  Custom Three.js rendering pipeline with PMREM room reflections, ACES Filmic tone mapping,
                  soft PCF shadows, clearcoat, microfiber sheen, glass transmission, and iridescence.
                </p>
                <div class="tech-tags">
                  <span>WebGL2</span>
                  <span>glTF 2.0</span>
                  <span>Material Variants</span>
                </div>
              </article>

              <article class="tech-card">
                <div class="tech-index mono">02</div>
                <h3>Universal AR Placement</h3>
                <p>
                  Android launches native WebXR hit-test reticle placement at true 1:1 scale. iPhone and
                  iPad hand off cleanly to AR Quick Look via Google <code>&lt;model-viewer&gt;</code>, while
                  desktop shows an instant QR code.
                </p>
                <div class="tech-tags">
                  <span>WebXR Hit-Test</span>
                  <span>iOS Quick Look</span>
                  <span>Scene Viewer</span>
                </div>
              </article>

              <article class="tech-card">
                <div class="tech-index mono">03</div>
                <h3>Immersive WebXR Showroom</h3>
                <p>
                  Enter <code>immersive-vr</code> on Meta Quest or compatible headsets with laser ray
                  pointers, hand-tracking meshes, and direct trigger grab-to-rotate inspection in a dark
                  gallery space.
                </p>
                <div class="tech-tags">
                  <span>immersive-vr</span>
                  <span>Hand Tracking</span>
                  <span>Offline PWA</span>
                </div>
              </article>
            </div>
          </section>
        </main>

        <footer class="site-footer">
          <div class="footer-inner">
            <div class="footer-brand">
              <span class="brand-glyph small" aria-hidden="true"></span>
              <span>GENESIX SPATIAL</span>
            </div>
            <p class="footer-note">
              Real-time PBR sample assets courtesy of Khronos Group (CC0 / CC BY 4.0). Installable PWA
              with offline caching.
            </p>
          </div>
        </footer>
      </div>
    `;

    this.gridEl = this.root.querySelector('#asset-grid');
    this.countEl = this.root.querySelector('#catalog-count');

    this.bindEvents();
    this.renderGrid();
    this.initHeroViewer();
  }

  private initHeroViewer(): void {
    const host = this.root.querySelector<HTMLElement>('#hero-canvas-host');
    const loadingEl = this.root.querySelector<HTMLElement>('#hero-stage-loading');
    const fillEl = this.root.querySelector<HTMLElement>('#hero-progress-fill');
    const textEl = this.root.querySelector<HTMLElement>('#hero-progress-text');

    if (!host) return;

    this.heroViewer = new SpatialViewerEngine(host, {
      compact: true,
      initialPreset: 'studio',
      autoRotate: true,
      showStage: true,
      enableXR: false,
      callbacks: {
        onProgress: (pct) => {
          if (loadingEl) loadingEl.classList.remove('is-hidden');
          if (fillEl) fillEl.style.width = `${pct}%`;
          if (textEl) textEl.textContent = `Loading PBR asset ${pct}%`;
        },
        onLoaded: () => {
          if (loadingEl) loadingEl.classList.add('is-hidden');
        },
        onError: (msg) => {
          if (textEl) textEl.textContent = msg;
        }
      }
    });

    this.heroViewer.loadAsset(this.featuredAsset);
  }

  private bindEvents(): void {
    const searchInput = this.root.querySelector<HTMLInputElement>('#catalog-search');
    searchInput?.addEventListener('input', (e) => {
      this.searchQuery = (e.target as HTMLInputElement).value.trim().toLowerCase();
      this.renderGrid();
    });

    const sortSelect = this.root.querySelector<HTMLSelectElement>('#catalog-sort');
    sortSelect?.addEventListener('change', (e) => {
      this.sortBy = (e.target as HTMLSelectElement).value as 'featured' | 'title' | 'size';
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

    this.root.querySelector('#hero-inspect-btn')?.addEventListener('click', () => {
      this.callbacks.onOpenAsset(this.featuredAsset.id);
    });

    this.root.querySelector('#hero-ar-btn')?.addEventListener('click', () => {
      this.callbacks.onQuickAR(this.featuredAsset);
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
        const dimEl = this.root.querySelector('#hero-asset-dim');
        if (titleEl) titleEl.textContent = asset.title;
        if (dimEl) dimEl.textContent = asset.dimensionsLabel;

        this.heroViewer?.loadAsset(asset);
      });
    });
  }

  private getFilteredAssets(): CatalogAsset[] {
    let list = CATALOG_ASSETS.filter((asset) => {
      const catMatch = this.selectedCategory === 'all' || asset.category === this.selectedCategory;
      if (!catMatch) return false;
      if (!this.searchQuery) return true;
      const haystack = [
        asset.title,
        asset.subtitle,
        asset.category,
        asset.materialsSummary,
        ...asset.extensions
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(this.searchQuery);
    });

    if (this.sortBy === 'title') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (this.sortBy === 'size') {
      list = [...list].sort((a, b) => a.fileSizeMB - b.fileSizeMB);
    }

    return list;
  }

  private renderGrid(): void {
    if (!this.gridEl || !this.countEl) return;
    const assets = this.getFilteredAssets();
    this.countEl.textContent = `${assets.length} ${assets.length === 1 ? 'asset' : 'assets'}`;

    if (assets.length === 0) {
      this.gridEl.innerHTML = `
        <div class="empty-state">
          <p>No 3D assets match "<strong>${this.searchQuery}</strong>".</p>
          <button class="btn btn-secondary" id="reset-filters-btn">Reset filters</button>
        </div>
      `;
      this.gridEl.querySelector('#reset-filters-btn')?.addEventListener('click', () => {
        this.selectedCategory = 'all';
        this.searchQuery = '';
        const input = this.root.querySelector<HTMLInputElement>('#catalog-search');
        if (input) input.value = '';
        this.root.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((b) => {
          const active = b.dataset.category === 'all';
          b.classList.toggle('is-active', active);
        });
        this.renderGrid();
      });
      return;
    }

    this.gridEl.innerHTML = assets
      .map(
        (asset) => `
      <article class="asset-card" data-open-asset="${asset.id}">
        <div class="asset-media" style="--card-accent: ${asset.accentColor}">
          <img
            src="${resolveAssetUrl(asset.thumbnailFile)}"
            alt="${asset.title} preview"
            class="asset-thumb"
            loading="lazy"
          />
          <div class="asset-media-scrim"></div>
          <div class="asset-media-top">
            <span class="cat-badge">${asset.category}</span>
            <div class="xr-badges">
              <span class="mini-badge">AR</span>
              <span class="mini-badge">VR</span>
              ${asset.hasVariants ? '<span class="mini-badge is-accent">3 Variants</span>' : ''}
            </div>
          </div>
          <button class="card-quick-ar" data-quick-ar="${asset.id}" aria-label="Launch ${asset.title} in AR">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 8v8M8 12h8"/></svg>
            AR
          </button>
        </div>

        <div class="asset-body">
          <div class="asset-title-row">
            <h3 class="asset-title">${asset.title}</h3>
            <span class="asset-size mono">${asset.fileSizeMB.toFixed(1)} MB</span>
          </div>
          <p class="asset-subtitle">${asset.subtitle}</p>
          <div class="asset-specs">
            <span class="mono">${asset.dimensionsLabel}</span>
            <span>·</span>
            <span>${asset.materialsSummary}</span>
          </div>
          <div class="asset-ext-row">
            ${asset.extensions
              .slice(0, 3)
              .map((ext) => `<span class="ext-chip">${ext}</span>`)
              .join('')}
          </div>
        </div>
      </article>`
      )
      .join('');

    this.gridEl.querySelectorAll<HTMLElement>('[data-open-asset]').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.closest('[data-quick-ar]')) return;
        const id = card.dataset.openAsset;
        if (id) this.callbacks.onOpenAsset(id);
      });
    });

    this.gridEl.querySelectorAll<HTMLButtonElement>('[data-quick-ar]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.quickAr;
        const asset = CATALOG_ASSETS.find((a) => a.id === id);
        if (asset) this.callbacks.onQuickAR(asset);
      });
    });
  }

  public dispose(): void {
    this.heroViewer?.dispose();
    this.heroViewer = null;
  }
}
