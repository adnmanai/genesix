import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { getAssetById } from './data/catalog';
import { detectXRCapabilities } from './engine/capabilities';
import { XRLaunchModal } from './engine/quicklook';
import { CatalogPage } from './components/CatalogPage';
import { ViewerPage } from './components/ViewerPage';
import { XRCapabilities } from './types';

const appRoot = document.querySelector<HTMLElement>('#app');
if (!appRoot) {
  throw new Error('Root #app element not found.');
}

let activeView: CatalogPage | ViewerPage | null = null;
let cachedCaps: XRCapabilities | null = null;
const xrModal = new XRLaunchModal();

function syncNetworkBadge(): void {
  const pill = document.querySelector<HTMLElement>('#pwa-status');
  const text = document.querySelector<HTMLElement>('#pwa-status-text');
  if (!pill || !text) return;
  const online = navigator.onLine;
  pill.classList.toggle('is-offline', !online);
  text.textContent = online ? 'Online' : 'Offline';
}

window.addEventListener('online', syncNetworkBadge);
window.addEventListener('offline', syncNetworkBadge);

// Auto-update Service Worker with offline support
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    updateSW(true);
  },
  onOfflineReady() {
    console.log('[Genesix PWA] App shell cached and ready offline.');
  }
});

function navigate(hash: string): void {
  window.location.hash = hash;
}

async function renderRoute(): Promise<void> {
  if (!cachedCaps) {
    cachedCaps = await detectXRCapabilities();
  }

  activeView?.dispose();
  activeView = null;
  xrModal.close();

  const hash = window.location.hash || '#/';
  const assetMatch = hash.match(/^#\/asset\/([a-z0-9-]+)$/i);

  if (assetMatch) {
    const asset = getAssetById(assetMatch[1]);
    if (asset) {
      document.title = `${asset.title} — Genesix Spatial 3D`;
      document.body.classList.add('is-viewer-route');
      const viewer = new ViewerPage(appRoot!, asset, cachedCaps, {
        onBack: () => navigate('#/'),
        onOpenXRModal: (targetAsset, actions) => {
          xrModal.open(targetAsset, cachedCaps!, {
            onStartWebXRAR: actions.startAR,
            onStartWebXRVR: actions.startVR,
            activeVariant: actions.activeVariant
          });
        }
      });
      viewer.mount();
      activeView = viewer;
      window.scrollTo({ top: 0 });
      return;
    }
  }

  document.title = 'Genesix Spatial — Carthage & Tunisia 3D, AR & VR Catalog';
  document.body.classList.remove('is-viewer-route');

  const catalog = new CatalogPage(appRoot!, cachedCaps, {
    onOpenAsset: (id) => navigate(`#/asset/${id}`),
    onQuickAR: (asset) => {
      xrModal.open(asset, cachedCaps!, {
        onStartWebXRAR: () => navigate(`#/asset/${asset.id}`),
        onStartWebXRVR: () => navigate(`#/asset/${asset.id}`)
      });
    }
  });
  catalog.mount();
  activeView = catalog;
  syncNetworkBadge();
}

window.addEventListener('hashchange', () => {
  void renderRoute();
});

void renderRoute();
