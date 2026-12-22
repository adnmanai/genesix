import { AssetCategory, CatalogAsset, XRCapabilities } from '../types';
import {
  CATALOG_ASSETS,
  CATEGORIES,
  getSketchfabEmbedUrl,
  resolveAssetUrl
} from '../data/catalog';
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
  private sortBy: 'featured' | 'title' | 'polygons' = 'featured';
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
    const heroSwitchIds = ['el-jem-amphitheatre', 'dougga-roman-theatre', 'shield-ksour-essef'];
    const heroQuickSwitchAssets = heroSwitchIds
      .map((id) => CATALOG_ASSETS.find((a) => a.id === id))
      .filter((a): a is CatalogAsset => Boolean(a));

    const heritageCount = CATALOG_ASSETS.filter(
      (a) => a.category === 'carthage' || a.category === 'tunisia'
    ).length;

    this.root.innerHTML = `
      <div class="catalog-shell">
        <header class="site-header">
          <div class="header-inner">
            <a href="#/" class="brand-mark" aria-label="Genesix Spatial Heritage Catalog">
              <span class="brand-glyph" aria-hidden="true"></span>
              <span class="brand-name">GENESIX</span>
              <span class="brand-tag">CARTHAGE · XR</span>
            </a>

            <div class="header-search-wrap">
              <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input
                type="search"
                id="catalog-search"
                class="search-input"
                placeholder="Search Carthage, Tanit, Bardo, Sidi Bou Said..."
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
                <span>Carthage · Tunisia · AR &amp; VR Archive</span>
              </div>
              <h1 class="hero-title">
                Carthage &amp; Tunisian<br />
                heritage, in 3D &amp; XR.
              </h1>
              <p class="hero-desc">
                Explore <strong>${heritageCount} museum-grade 3D digital twins</strong>—up to
                <strong>5M polygons</strong>—featuring El Jem, Dougga, Thuburbo Majus, Bulla Regia,
                Carthage, Hannibal, the Bardo Museum, and Kairouan.
              </p>

              <div class="hero-actions">
                <button class="btn btn-primary" id="hero-inspect-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>
                  Inspect in 3D
                </button>
                <button class="btn btn-secondary" id="hero-ar-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 8v8M8 12h8"/></svg>
                  AR / Source
                </button>
              </div>

              <div class="hero-meta-bar">
                <div class="meta-cell">
                  <span class="meta-label">Featured</span>
                  <span class="meta-value" id="hero-asset-title">${this.featuredAsset.title}</span>
                </div>
                <div class="meta-cell">
                  <span class="meta-label">Origin</span>
                  <span class="meta-value" id="hero-asset-origin">${this.featuredAsset.location || this.featuredAsset.dimensionsLabel}</span>
                </div>
                <div class="meta-cell">
                  <span class="meta-label">Archive</span>
                  <span class="meta-value mono">${CATALOG_ASSETS.length} 3D Assets</span>
                </div>
              </div>
            </div>

            <div class="hero-stage-card">
              <div class="hero-stage-canvas" id="hero-canvas-host" aria-label="Interactive 3D hero preview"></div>
              <div class="hero-stage-loading is-hidden" id="hero-stage-loading">
                <div class="progress-track"><div class="progress-fill" id="hero-progress-fill"></div></div>
                <span id="hero-progress-text">Loading PBR stage...</span>
              </div>
              <div class="hero-stage-badge" id="hero-stage-badge">
                <span class="live-dot"></span>
                <span id="hero-stage-badge-text">Live 3D Scan · Drag to orbit</span>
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
                    <span>${
                      asset.id === 'el-jem-amphitheatre'
                        ? 'El Jem (4.9M)'
                        : asset.id === 'dougga-roman-theatre'
                          ? 'Dougga (1.5M)'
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
                <span class="eyebrow">Public Heritage &amp; WebXR Library</span>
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
                  <option value="polygons">Detail (Polygons)</option>
                </select>
              </label>
            </div>

            <div class="asset-grid" id="asset-grid"></div>
          </section>

          <section class="tech-section">
            <div class="section-header">
              <div>
                <span class="eyebrow">Heritage Archives</span>
                <h2 class="section-title">Additional Open Research Datasets</h2>
              </div>
            </div>

            <div class="tech-grid">
              <article class="tech-card">
                <div class="tech-index mono">01</div>
                <h3>Tanit XR Virtual Museum</h3>
                <p>
                  Volunteer-led digital preservation scanning Carthage’s Tophet, Byrsa Hill, Roman
                  Villas, Zaghouan Water Temple, and Kairouan under open Creative Commons licenses.
                </p>
                <div class="tech-tags">
                  <a href="https://tanitxr.org" target="_blank" rel="noopener noreferrer">tanitxr.org ↗</a>
                  <a href="https://sketchfab.com/TanitXROrg" target="_blank" rel="noopener noreferrer">Sketchfab ↗</a>
                </div>
              </article>

              <article class="tech-card">
                <div class="tech-index mono">02</div>
                <h3>Open Heritage 3D (LiDAR)</h3>
                <p>
                  Full terrestrial laser scan of the <strong>Amphitheatre of Carthage</strong>
                  (7.63 GB, Leica HDS6000, EU ATHENA project, DOI: 10.26301/qkhk-s475) available for
                  decimation and VR reconstruction.
                </p>
                <div class="tech-tags">
                  <a href="https://openheritage3d.org" target="_blank" rel="noopener noreferrer">openheritage3d.org ↗</a>
                  <span>CC BY-NC-SA</span>
                </div>
              </article>

              <article class="tech-card">
                <div class="tech-index mono">03</div>
                <h3>WebXR AR/VR Engine</h3>
                <p>
                  Switch to the <strong>WebXR GLB Lab</strong> filter to test offline PBR models with
                  live colorway variants, Android hit-test AR, iOS Quick Look USDZ, and Meta Quest
                  hand-tracking VR.
                </p>
                <div class="tech-tags">
                  <span>immersive-ar</span>
                  <span>immersive-vr</span>
                  <span>Quick Look</span>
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
              Carthage &amp; Tunisia scans courtesy of Tanit XR, British Museum (artfletch),
              Arqueomodel3D, and community creators (CC BY / CC BY-NC-SA). Demo GLBs by Khronos Group.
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
    const loadingEl = this.root.querySelector<HTMLElement>('#hero-stage-loading');
    const fillEl = this.root.querySelector<HTMLElement>('#hero-progress-fill');
    const textEl = this.root.querySelector<HTMLElement>('#hero-progress-text');
    const badgeText = this.root.querySelector<HTMLElement>('#hero-stage-badge-text');

    if (!host) return;

    this.heroViewer?.dispose();
    this.heroViewer = null;
    host.innerHTML = '';

    if (asset.sourceType === 'sketchfab' && asset.sketchfabUid) {
      loadingEl?.classList.add('is-hidden');
      if (badgeText) badgeText.textContent = 'Live 3D Scan · Drag to orbit';
      const iframe = document.createElement('iframe');
      iframe.src = getSketchfabEmbedUrl(asset.sketchfabUid, true);
      iframe.title = asset.title;
      iframe.className = 'hero-embed-frame';
      iframe.setAttribute('allow', 'autoplay; fullscreen; xr-spatial-tracking');
      iframe.setAttribute('allowfullscreen', 'true');
      host.appendChild(iframe);
      return;
    }

    if (badgeText) badgeText.textContent = 'Offline WebGL · Drag to orbit';
    this.heroViewer = new SpatialViewerEngine(host, {
      compact: true,
      initialPreset: 'studio',
      autoRotate: true,
      showStage: true,
      enableXR: false,
      callbacks: {
        onProgress: (pct) => {
          loadingEl?.classList.remove('is-hidden');
          if (fillEl) fillEl.style.width = `${pct}%`;
          if (textEl) textEl.textContent = `Loading PBR asset ${pct}%`;
        },
        onLoaded: () => {
          loadingEl?.classList.add('is-hidden');
        },
        onError: (msg) => {
          if (textEl) textEl.textContent = msg;
        }
      }
    });

    this.heroViewer.loadAsset(asset);
  }

  private bindEvents(): void {
    const searchInput = this.root.querySelector<HTMLInputElement>('#catalog-search');
    searchInput?.addEventListener('input', (e) => {
      this.searchQuery = (e.target as HTMLInputElement).value.trim().toLowerCase();
      this.renderGrid();
    });

    const sortSelect = this.root.querySelector<HTMLSelectElement>('#catalog-sort');
    sortSelect?.addEventListener('change', (e) => {
      this.sortBy = (e.target as HTMLSelectElement).value as 'featured' | 'title' | 'polygons';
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
        const originEl = this.root.querySelector('#hero-asset-origin');
        if (titleEl) titleEl.textContent = asset.title;
        if (originEl) originEl.textContent = asset.location || asset.dimensionsLabel;

        this.loadHeroAsset(asset);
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
        asset.location || '',
        asset.era || '',
        asset.attribution,
        asset.materialsSummary,
        ...asset.extensions
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(this.searchQuery);
    });

    if (this.sortBy === 'title') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (this.sortBy === 'polygons') {
      list = [...list].sort((a, b) => (b.faceCount ?? 0) - (a.faceCount ?? 0));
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
      .map((asset) => {
        const isHeritage = asset.sourceType === 'sketchfab';
        const metricText = isHeritage
          ? asset.faceCount
            ? asset.faceCount >= 1_000_000
              ? `${(asset.faceCount / 1_000_000).toFixed(1)}M poly`
              : `${Math.round(asset.faceCount / 1000)}k poly`
            : '3D Scan'
          : `${(asset.fileSizeMB ?? 0).toFixed(1)} MB`;

        const catLabel =
          asset.category === 'carthage'
            ? 'Carthage'
            : asset.category === 'tunisia'
              ? 'Tunisia'
              : 'WebXR GLB';

        return `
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
            <span class="cat-badge">${catLabel}</span>
            <div class="xr-badges">
              ${
                isHeritage
                  ? `<span class="mini-badge is-accent">3D Scan</span><span class="mini-badge">GLB</span>`
                  : `<span class="mini-badge">AR</span><span class="mini-badge">VR</span>${
                      asset.hasVariants ? '<span class="mini-badge is-accent">3 Variants</span>' : ''
                    }`
              }
            </div>
          </div>
          <button class="card-quick-ar" data-quick-ar="${asset.id}" aria-label="${isHeritage ? `Download ${asset.title}` : `Launch ${asset.title} in AR`}">
            ${
              isHeritage
                ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg> Source`
                : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 8v8M8 12h8"/></svg> AR`
            }
          </button>
        </div>

        <div class="asset-body">
          <div class="asset-title-row">
            <h3 class="asset-title">${asset.title}</h3>
            <span class="asset-size mono">${metricText}</span>
          </div>
          <p class="asset-subtitle">${asset.subtitle}</p>
          <div class="asset-specs">
            <span>${asset.location || asset.dimensionsLabel}</span>
            <span>·</span>
            <span>${asset.attribution}</span>
          </div>
          <div class="asset-ext-row">
            ${asset.extensions
              .slice(0, 3)
              .map((ext) => `<span class="ext-chip">${ext}</span>`)
              .join('')}
          </div>
        </div>
      </article>`;
      })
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
