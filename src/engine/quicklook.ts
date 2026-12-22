import '@google/model-viewer';
import QRCode from 'qrcode';
import { CatalogAsset, XRCapabilities } from '../types';
import { resolveAssetUrl } from '../data/catalog';

export interface XRModalCallbacks {
  onStartWebXRAR?: () => void;
  onStartWebXRVR?: () => void;
  activeVariant?: string | null;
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
    document.body.appendChild(this.backdrop);
  }

  public async open(
    asset: CatalogAsset,
    caps: XRCapabilities,
    callbacks: XRModalCallbacks = {}
  ): Promise<void> {
    this.isOpen = true;
    const deepLink = `${window.location.origin}${window.location.pathname}#/asset/${asset.id}`;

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

    if (asset.sourceType === 'sketchfab') {
      const thumbUrl = resolveAssetUrl(asset.thumbnailFile);
      this.backdrop.innerHTML = `
        <div class="xr-modal" role="dialog" aria-modal="true" aria-labelledby="xr-modal-title">
          <div class="xr-modal-header">
            <div>
              <span class="eyebrow">${asset.location || 'Heritage 3D Scan'}</span>
              <h2 id="xr-modal-title">${asset.title}</h2>
              <p class="xr-modal-sub">${asset.era || 'Historical Scan'} · ${asset.license}</p>
            </div>
            <button class="icon-btn" id="xr-modal-close" aria-label="Close modal">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="xr-modal-grid">
            <div class="xr-quicklook-stage">
              <div class="heritage-modal-preview">
                <img src="${thumbUrl}" alt="${asset.title}" />
                <div class="heritage-modal-badge">${asset.faceCount ? `${asset.faceCount.toLocaleString()} polygons` : '3D Scan'}</div>
              </div>
              <div class="xr-device-note">
                Hosted live on Sketchfab under <strong>${asset.license}</strong> by <strong>${asset.attribution}</strong>.
                Download the free GLB/USDZ directly from the source page to place it locally in WebXR AR or iOS Quick Look.
              </div>
            </div>

            <div class="xr-options-panel">
              <div class="xr-option-block">
                <div class="xr-option-head">
                  <span class="badge-dot is-live"></span>
                  <strong>Official Download (GLB / USDZ / OBJ)</strong>
                </div>
                <p>Open the verified Sketchfab archive page to download this mesh and inspect it in Blender, Unity, or mobile AR.</p>
                <a class="btn btn-primary btn-block" href="${asset.sketchfabUrl}" target="_blank" rel="noopener noreferrer">
                  Open on Sketchfab
                </a>
              </div>

              <div class="xr-qr-block">
                ${qrDataUrl ? `<img src="${qrDataUrl}" alt="Scan to open ${asset.title} on mobile" class="xr-qr-img" />` : ''}
                <div>
                  <strong>Share / Mobile Preview</strong>
                  <p>Scan to open this interactive 3D heritage scan directly on your phone or headset browser.</p>
                  <button class="btn-link" id="xr-copy-link">Copy deep link</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      const modelUrl = new URL(resolveAssetUrl(asset.modelFile || ''), window.location.href).href;
      const canNativeAR = caps.arSupported || caps.iosQuickLookSupported || caps.isAndroid;

      this.backdrop.innerHTML = `
        <div class="xr-modal" role="dialog" aria-modal="true" aria-labelledby="xr-modal-title">
          <div class="xr-modal-header">
            <div>
              <span class="eyebrow">Spatial Experience</span>
              <h2 id="xr-modal-title">${asset.title}</h2>
              <p class="xr-modal-sub">Real-world height: ${Math.round(asset.realWorldHeightM * 100)} cm · ${asset.dimensionsLabel}</p>
            </div>
            <button class="icon-btn" id="xr-modal-close" aria-label="Close modal">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="xr-modal-grid">
            <div class="xr-quicklook-stage">
              <model-viewer
                id="mv-ar-bridge"
                src="${modelUrl}"
                alt="${asset.title} 3D model"
                ar
                ar-modes="quick-look webxr scene-viewer"
                ar-scale="auto"
                ${callbacks.activeVariant ? `variant-name="${callbacks.activeVariant}"` : ''}
                camera-controls
                touch-action="pan-y"
                auto-rotate
                shadow-intensity="1"
                environment-image="neutral"
                exposure="1.05"
                class="mv-element"
              >
                <button slot="ar-button" class="btn btn-primary mv-ar-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 8v8M8 12h8"/></svg>
                  ${caps.iosQuickLookSupported ? 'Open in iOS AR Quick Look' : caps.isAndroid ? 'View in Your Space (AR)' : 'Launch AR Preview'}
                </button>
              </model-viewer>
              <div class="xr-device-note">
                ${
                  canNativeAR
                    ? 'Tap above to place this asset at true 1:1 scale on any floor or tabletop using native AR tracking.'
                    : 'Using Google &lt;model-viewer&gt; with automatic USDZ export for iPhone/iPad Quick Look &amp; Scene Viewer for Android.'
                }
              </div>
            </div>

            <div class="xr-options-panel">
              <div class="xr-option-block">
                <div class="xr-option-head">
                  <span class="badge-dot ${caps.arSupported ? 'is-live' : ''}"></span>
                  <strong>WebXR AR (Android / Chrome)</strong>
                </div>
                <p>Real-time hit-test reticle placement powered by our custom Three.js WebXR engine.</p>
                <button class="btn btn-secondary btn-block" id="xr-start-webxr-ar" ${caps.arSupported ? '' : 'disabled'}>
                  ${caps.arSupported ? 'Launch WebXR AR Session' : 'Requires WebXR AR device'}
                </button>
              </div>

              <div class="xr-option-block">
                <div class="xr-option-head">
                  <span class="badge-dot ${caps.vrSupported ? 'is-live' : ''}"></span>
                  <strong>WebXR VR (Meta Quest / Headsets)</strong>
                </div>
                <p>Step inside the dark gallery showroom with controller ray &amp; hand-tracking grab controls.</p>
                <button class="btn btn-secondary btn-block" id="xr-start-webxr-vr" ${caps.vrSupported ? '' : 'disabled'}>
                  ${caps.vrSupported ? 'Enter VR Showroom' : 'Requires WebXR VR headset'}
                </button>
              </div>

              <div class="xr-qr-block">
                ${qrDataUrl ? `<img src="${qrDataUrl}" alt="Scan to open ${asset.title} in AR on mobile" class="xr-qr-img" />` : ''}
                <div>
                  <strong>Scan for Mobile AR</strong>
                  <p>Open on iPhone (Quick Look USDZ) or Android (WebXR / Scene Viewer) to place in your room.</p>
                  <button class="btn-link" id="xr-copy-link">Copy deep link</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    this.backdrop.classList.add('is-open');
    this.backdrop.setAttribute('aria-hidden', 'false');

    this.backdrop.querySelector('#xr-modal-close')?.addEventListener('click', () => this.close());
    this.backdrop.querySelector('#xr-start-webxr-ar')?.addEventListener('click', () => {
      this.close();
      callbacks.onStartWebXRAR?.();
    });
    this.backdrop.querySelector('#xr-start-webxr-vr')?.addEventListener('click', () => {
      this.close();
      callbacks.onStartWebXRVR?.();
    });
    this.backdrop.querySelector('#xr-copy-link')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      try {
        await navigator.clipboard.writeText(deepLink);
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = 'Copy deep link';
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
