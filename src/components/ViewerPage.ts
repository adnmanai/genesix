import { CatalogAsset, LightingPresetId, ModelStats, XRCapabilities } from '../types';
import { getSketchfabEmbedUrl } from '../data/catalog';
import { LIGHTING_PRESET_LIST } from '../engine/studio';
import { ProjectedHotspot, SpatialViewerEngine } from '../engine/viewer';

export interface ViewerPageCallbacks {
  onBack: () => void;
  onOpenXRModal: (
    asset: CatalogAsset,
    actions: { startAR: () => void; startVR: () => void; activeVariant: string | null }
  ) => void;
}

export class ViewerPage {
  private root: HTMLElement;
  private asset: CatalogAsset;
  private caps: XRCapabilities;
  private callbacks: ViewerPageCallbacks;
  private engine: SpatialViewerEngine | null = null;
  private hotspotsLayer: HTMLElement | null = null;
  private activeHotspotId: string | null = null;
  private activeLighting: LightingPresetId = 'studio';
  private autoRotate = true;
  private hotspotsEnabled = true;
  private dimensionsVisible = false;
  private wireframeEnabled = false;
  private inspectorOpen = false;
  private stats: ModelStats | null = null;

  constructor(
    root: HTMLElement,
    asset: CatalogAsset,
    caps: XRCapabilities,
    callbacks: ViewerPageCallbacks
  ) {
    this.root = root;
    this.asset = asset;
    this.caps = caps;
    this.callbacks = callbacks;
  }

  public mount(): void {
    if (this.asset.sourceType === 'sketchfab' && this.asset.sketchfabUid) {
      this.mountSketchfabViewer();
      return;
    }
    this.mountLocalGLBViewer();
  }

  private mountSketchfabViewer(): void {
    const embedUrl = getSketchfabEmbedUrl(this.asset.sketchfabUid!, true);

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
            <button class="icon-text-btn" id="viewer-back-btn" aria-label="Back to catalog">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
              <span>Catalog</span>
            </button>
            <div class="viewer-asset-meta">
              <span class="viewer-cat">${this.asset.location || this.asset.category}</span>
              <h1 class="viewer-title">${this.asset.title}</h1>
            </div>
          </div>

          <div class="viewer-top-right">
            <a
              class="btn btn-secondary btn-sm"
              href="${this.asset.sketchfabUrl}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
              <span>Download GLB</span>
            </a>
            <button class="btn btn-primary btn-sm" id="viewer-ar-btn">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 8v8M8 12h8"/></svg>
              <span>Share / AR</span>
            </button>
            <button class="icon-btn" id="viewer-inspector-toggle" aria-label="Toggle heritage info" title="Historical Info">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
            </button>
          </div>
        </header>

        <aside class="inspector-drawer" id="inspector-drawer" aria-hidden="true">
          <div class="inspector-head">
            <div>
              <span class="eyebrow">Heritage Archive</span>
              <h2>${this.asset.title}</h2>
            </div>
            <button class="icon-btn xs" id="inspector-close" aria-label="Close inspector">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="inspector-content">
            <p class="inspector-desc">${this.asset.description}</p>

            <div class="inspector-section">
              <span class="inspector-label">Site &amp; Provenance</span>
              <div class="telemetry-grid">
                <div class="telemetry-cell"><span>${this.asset.location || 'Tunisia'}</span><small>Location</small></div>
                <div class="telemetry-cell"><span>${this.asset.era || 'Heritage'}</span><small>Period</small></div>
                <div class="telemetry-cell"><span class="mono">${this.asset.faceCount ? this.asset.faceCount.toLocaleString() : '—'}</span><small>Polygons</small></div>
                <div class="telemetry-cell"><span>${this.asset.dimensionsLabel}</span><small>Est. Scale</small></div>
              </div>
            </div>

            <div class="inspector-section">
              <span class="inspector-label">Materials &amp; Capture</span>
              <div class="chip-wrap">
                ${this.asset.extensions.map((ext) => `<span class="ext-chip">${ext}</span>`).join('')}
              </div>
            </div>

            <div class="inspector-section inspector-credit">
              <span class="inspector-label">Attribution &amp; License</span>
              <p>${this.asset.attribution} · ${this.asset.license}</p>
            </div>
          </div>
        </aside>
      </div>
    `;

    this.root.querySelector('#viewer-back-btn')?.addEventListener('click', () => {
      this.callbacks.onBack();
    });
    this.root.querySelector('#viewer-ar-btn')?.addEventListener('click', () => {
      this.callbacks.onOpenXRModal(this.asset, {
        startAR: () => undefined,
        startVR: () => undefined,
        activeVariant: null
      });
    });
    this.root.querySelector('#viewer-inspector-toggle')?.addEventListener('click', () => {
      this.setInspectorOpen(!this.inspectorOpen);
    });
    this.root.querySelector('#inspector-close')?.addEventListener('click', () => {
      this.setInspectorOpen(false);
    });
  }

  private mountLocalGLBViewer(): void {
    this.root.innerHTML = `
      <div class="viewer-shell">
        <div class="viewer-canvas-host" id="viewer-canvas-host"></div>

        <div class="hotspots-layer" id="hotspots-layer"></div>

        <div class="viewer-loading" id="viewer-loading">
          <div class="viewer-loading-card">
            <span class="eyebrow">Streaming GLB · PBR</span>
            <h3>${this.asset.title}</h3>
            <div class="progress-track"><div class="progress-fill" id="viewer-progress-fill"></div></div>
            <div class="viewer-loading-meta mono">
              <span id="viewer-progress-pct">0%</span>
              <span>${(this.asset.fileSizeMB ?? 0).toFixed(1)} MB</span>
            </div>
          </div>
        </div>

        <header class="viewer-topbar">
          <div class="viewer-top-left">
            <button class="icon-text-btn" id="viewer-back-btn" aria-label="Back to catalog">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
              <span>Catalog</span>
            </button>
            <div class="viewer-asset-meta">
              <span class="viewer-cat">${this.asset.category}</span>
              <h1 class="viewer-title">${this.asset.title}</h1>
            </div>
          </div>

          <div class="viewer-top-right">
            <button class="btn btn-secondary btn-sm" id="viewer-vr-btn" title="${this.caps.vrSupported ? 'Enter WebXR VR' : 'VR info / headset check'}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="7" width="20" height="11" rx="3"/><path d="M9 18l2-3h2l2 3"/><circle cx="7.5" cy="12.5" r="1.2"/><circle cx="16.5" cy="12.5" r="1.2"/></svg>
              <span>VR</span>
            </button>
            <button class="btn btn-primary btn-sm" id="viewer-ar-btn">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 8v8M8 12h8"/></svg>
              <span>View in AR</span>
            </button>
            <button class="icon-btn" id="viewer-inspector-toggle" aria-label="Toggle spec inspector" title="Specs & Materials">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
            </button>
          </div>
        </header>

        <div class="xr-toast" id="xr-toast" aria-live="polite"></div>

        <aside class="hotspot-card" id="hotspot-card" aria-hidden="true">
          <div class="hotspot-card-head">
            <strong id="hotspot-card-title"></strong>
            <button class="icon-btn xs" id="hotspot-card-close" aria-label="Close hotspot detail">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <p id="hotspot-card-detail"></p>
        </aside>

        <aside class="inspector-drawer" id="inspector-drawer" aria-hidden="true">
          <div class="inspector-head">
            <div>
              <span class="eyebrow">Technical Inspector</span>
              <h2>${this.asset.title}</h2>
            </div>
            <button class="icon-btn xs" id="inspector-close" aria-label="Close inspector">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="inspector-content" id="inspector-content">
            <p class="inspector-desc">${this.asset.description}</p>
            <div class="inspector-section">
              <span class="inspector-label">Loading geometry telemetry...</span>
            </div>
          </div>
        </aside>

        <div class="viewer-dock" id="viewer-dock">
          <div class="dock-group" id="variant-dock-group" hidden></div>

          <div class="dock-group" aria-label="Lighting environment">
            ${LIGHTING_PRESET_LIST.map(
              (preset) => `
              <button
                class="dock-btn ${preset.id === this.activeLighting ? 'is-active' : ''}"
                data-lighting="${preset.id}"
                title="${preset.description}"
              >
                ${preset.label}
              </button>`
            ).join('')}
          </div>

          <div class="dock-divider"></div>

          <div class="dock-group" aria-label="Camera angles">
            <button class="dock-btn" data-cam="hero">Hero</button>
            <button class="dock-btn" data-cam="detail">Detail</button>
            <button class="dock-btn" data-cam="side">Side</button>
            <button class="dock-btn" data-cam="top">Top</button>
          </div>

          <div class="dock-divider"></div>

          <div class="dock-group" aria-label="Inspection tools">
            <button class="dock-icon-btn is-active" id="toggle-rotate" title="Auto-rotate">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>
            </button>
            <button class="dock-icon-btn is-active" id="toggle-hotspots" title="Hotspots">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/></svg>
            </button>
            <button class="dock-icon-btn" id="toggle-dimensions" title="Bounding box">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>
            </button>
            <button class="dock-icon-btn" id="toggle-wireframe" title="Wireframe">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>
            </button>
            <button class="dock-icon-btn" id="btn-snapshot" title="Save snapshot PNG">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;

    this.hotspotsLayer = this.root.querySelector('#hotspots-layer');
    this.initEngine();
    this.bindEvents();
  }

  private initEngine(): void {
    const host = this.root.querySelector<HTMLElement>('#viewer-canvas-host');
    const loadingEl = this.root.querySelector<HTMLElement>('#viewer-loading');
    const fillEl = this.root.querySelector<HTMLElement>('#viewer-progress-fill');
    const pctEl = this.root.querySelector<HTMLElement>('#viewer-progress-pct');

    if (!host) return;

    this.engine = new SpatialViewerEngine(host, {
      initialPreset: this.activeLighting,
      autoRotate: this.autoRotate,
      showStage: true,
      enableXR: true,
      callbacks: {
        onProgress: (pct) => {
          if (fillEl) fillEl.style.width = `${pct}%`;
          if (pctEl) pctEl.textContent = `${pct}%`;
        },
        onLoaded: (stats) => {
          this.stats = stats;
          loadingEl?.classList.add('is-hidden');
          this.renderVariantsBar(stats.variants, stats.activeVariant);
          this.renderInspector();
        },
        onError: (msg) => {
          if (pctEl) pctEl.textContent = msg;
        },
        onHotspotsUpdate: (projected) => this.renderHotspots(projected),
        onXRSessionStart: (mode) => {
          this.showToast(mode === 'immersive-ar' ? 'WebXR AR active' : 'WebXR VR Showroom active');
        },
        onXRSessionEnd: () => {
          this.showToast('Exited XR session');
        },
        onXRStatus: (msg) => this.showToast(msg)
      }
    });

    this.engine.loadAsset(this.asset);
  }

  private renderVariantsBar(variants: string[], active: string | null): void {
    const group = this.root.querySelector<HTMLElement>('#variant-dock-group');
    if (!group) return;
    if (variants.length === 0) {
      group.hidden = true;
      return;
    }

    group.hidden = false;
    group.innerHTML = variants
      .map(
        (name) => `
      <button
        class="dock-btn variant-btn ${name === active ? 'is-active' : ''}"
        data-variant="${name}"
      >
        ${name}
      </button>`
      )
      .join('');

    group.querySelectorAll<HTMLButtonElement>('[data-variant]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const name = btn.dataset.variant;
        if (!name || !this.engine) return;
        await this.engine.selectVariant(name);
        group.querySelectorAll<HTMLButtonElement>('[data-variant]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.variant === name);
        });
        if (this.stats) {
          this.stats.activeVariant = name;
          this.renderInspector();
        }
        this.showToast(`Colorway switched to ${name}`);
      });
    });
  }

  private renderHotspots(projected: ProjectedHotspot[]): void {
    if (!this.hotspotsLayer || !this.hotspotsEnabled) return;

    for (let i = 0; i < projected.length; i++) {
      const p = projected[i];
      let btn = this.hotspotsLayer.querySelector<HTMLButtonElement>(
        `[data-hotspot-id="${p.def.id}"]`
      );
      if (!btn) {
        btn = document.createElement('button');
        btn.className = 'hotspot-pin';
        btn.dataset.hotspotId = p.def.id;
        btn.innerHTML = `<span class="pin-core">${i + 1}</span><span class="pin-label">${p.def.label}</span>`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectHotspot(p.def.id);
        });
        this.hotspotsLayer.appendChild(btn);
      }

      btn.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      btn.style.opacity = p.visible ? '1' : '0';
      btn.style.pointerEvents = p.visible ? 'auto' : 'none';
      btn.classList.toggle('is-active', p.def.id === this.activeHotspotId);
    }
  }

  private selectHotspot(id: string): void {
    const def = this.asset.hotspots.find((h) => h.id === id);
    if (!def || !this.engine) return;

    this.activeHotspotId = id;
    this.engine.focusHotspot(def);

    const card = this.root.querySelector<HTMLElement>('#hotspot-card');
    const title = this.root.querySelector('#hotspot-card-title');
    const detail = this.root.querySelector('#hotspot-card-detail');
    if (title) title.textContent = def.label;
    if (detail) detail.textContent = def.detail;
    card?.classList.add('is-open');
    card?.setAttribute('aria-hidden', 'false');
  }

  private closeHotspotCard(): void {
    this.activeHotspotId = null;
    const card = this.root.querySelector<HTMLElement>('#hotspot-card');
    card?.classList.remove('is-open');
    card?.setAttribute('aria-hidden', 'true');
  }

  private renderInspector(): void {
    const content = this.root.querySelector('#inspector-content');
    if (!content) return;

    const s = this.stats;
    content.innerHTML = `
      <p class="inspector-desc">${this.asset.description}</p>

      ${
        s
          ? `
      <div class="inspector-section">
        <span class="inspector-label">Geometry Telemetry</span>
        <div class="telemetry-grid">
          <div class="telemetry-cell"><span class="mono">${s.triangles.toLocaleString()}</span><small>Triangles</small></div>
          <div class="telemetry-cell"><span class="mono">${s.meshes}</span><small>Meshes</small></div>
          <div class="telemetry-cell"><span class="mono">${s.materials}</span><small>Materials</small></div>
          <div class="telemetry-cell"><span class="mono">${s.textures}</span><small>Textures</small></div>
        </div>
      </div>

      <div class="inspector-section">
        <span class="inspector-label">Real-World Dimensions (AR 1:1)</span>
        <div class="mono inspector-dim">${this.asset.dimensionsLabel} · ${s.heightM} m tall</div>
      </div>

      <div class="inspector-section">
        <span class="inspector-label">Detected PBR Pipeline</span>
        <div class="chip-wrap">
          ${s.pbrFeatures.map((f) => `<span class="ext-chip">${f}</span>`).join('')}
        </div>
      </div>`
          : ''
      }

      ${
        this.asset.hotspots.length > 0
          ? `
      <div class="inspector-section">
        <span class="inspector-label">Interactive Hotspots</span>
        <div class="hotspot-list">
          ${this.asset.hotspots
            .map(
              (h, idx) => `
            <button class="hotspot-list-item" data-jump-hotspot="${h.id}">
              <span class="hotspot-num mono">0${idx + 1}</span>
              <span>
                <strong>${h.label}</strong>
                <small>${h.detail}</small>
              </span>
            </button>`
            )
            .join('')}
        </div>
      </div>`
          : ''
      }

      <div class="inspector-section inspector-credit">
        <span class="inspector-label">Source & License</span>
        <p>${this.asset.attribution} · ${this.asset.license}</p>
      </div>
    `;

    content.querySelectorAll<HTMLButtonElement>('[data-jump-hotspot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.jumpHotspot;
        if (id) this.selectHotspot(id);
      });
    });
  }

  private setInspectorOpen(open: boolean): void {
    this.inspectorOpen = open;
    const drawer = this.root.querySelector<HTMLElement>('#inspector-drawer');
    drawer?.classList.toggle('is-open', open);
    drawer?.setAttribute('aria-hidden', String(!open));
  }

  private showToast(message: string): void {
    const toast = this.root.querySelector<HTMLElement>('#xr-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout((toast as HTMLElement & { _timer?: number })._timer);
    (toast as HTMLElement & { _timer?: number })._timer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3000);
  }

  private bindEvents(): void {
    this.root.querySelector('#viewer-back-btn')?.addEventListener('click', () => {
      this.callbacks.onBack();
    });

    this.root.querySelector('#viewer-ar-btn')?.addEventListener('click', () => {
      this.callbacks.onOpenXRModal(this.asset, {
        startAR: () => this.engine?.enterXR('immersive-ar'),
        startVR: () => this.engine?.enterXR('immersive-vr'),
        activeVariant: this.engine?.getActiveVariant() ?? null
      });
    });

    this.root.querySelector('#viewer-vr-btn')?.addEventListener('click', async () => {
      if (this.caps.vrSupported) {
        await this.engine?.enterXR('immersive-vr');
      } else {
        this.callbacks.onOpenXRModal(this.asset, {
          startAR: () => this.engine?.enterXR('immersive-ar'),
          startVR: () => this.engine?.enterXR('immersive-vr'),
          activeVariant: this.engine?.getActiveVariant() ?? null
        });
      }
    });

    this.root.querySelector('#viewer-inspector-toggle')?.addEventListener('click', () => {
      this.setInspectorOpen(!this.inspectorOpen);
    });
    this.root.querySelector('#inspector-close')?.addEventListener('click', () => {
      this.setInspectorOpen(false);
    });

    this.root.querySelector('#hotspot-card-close')?.addEventListener('click', () => {
      this.closeHotspotCard();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-lighting]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.lighting as LightingPresetId;
        this.activeLighting = id;
        this.engine?.setLightingPreset(id);
        this.root.querySelectorAll<HTMLButtonElement>('[data-lighting]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.lighting === id);
        });
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cam = btn.dataset.cam as 'hero' | 'detail' | 'side' | 'top';
        this.closeHotspotCard();
        this.engine?.setCameraPreset(cam, false);
      });
    });

    this.root.querySelector('#toggle-rotate')?.addEventListener('click', (e) => {
      this.autoRotate = !this.autoRotate;
      this.engine?.setAutoRotate(this.autoRotate);
      (e.currentTarget as HTMLElement).classList.toggle('is-active', this.autoRotate);
    });

    this.root.querySelector('#toggle-hotspots')?.addEventListener('click', (e) => {
      this.hotspotsEnabled = !this.hotspotsEnabled;
      this.engine?.setHotspotsEnabled(this.hotspotsEnabled);
      if (this.hotspotsLayer) this.hotspotsLayer.style.display = this.hotspotsEnabled ? '' : 'none';
      if (!this.hotspotsEnabled) this.closeHotspotCard();
      (e.currentTarget as HTMLElement).classList.toggle('is-active', this.hotspotsEnabled);
    });

    this.root.querySelector('#toggle-dimensions')?.addEventListener('click', (e) => {
      this.dimensionsVisible = !this.dimensionsVisible;
      this.engine?.setDimensionsVisible(this.dimensionsVisible);
      (e.currentTarget as HTMLElement).classList.toggle('is-active', this.dimensionsVisible);
    });

    this.root.querySelector('#toggle-wireframe')?.addEventListener('click', (e) => {
      this.wireframeEnabled = !this.wireframeEnabled;
      this.engine?.setWireframe(this.wireframeEnabled);
      (e.currentTarget as HTMLElement).classList.toggle('is-active', this.wireframeEnabled);
    });

    this.root.querySelector('#btn-snapshot')?.addEventListener('click', () => {
      if (!this.engine) return;
      const dataUrl = this.engine.captureSnapshot();
      const link = document.createElement('a');
      link.download = `genesix-${this.asset.id}.png`;
      link.href = dataUrl;
      link.click();
      this.showToast('Snapshot saved as PNG');
    });
  }

  public dispose(): void {
    this.engine?.dispose();
    this.engine = null;
  }
}
