import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { getAssetById } from './data/catalog';
import { XRLaunchModal } from './engine/quicklook';
import { CatalogPage } from './components/CatalogPage';
import { ViewerPage } from './components/ViewerPage';
import { DocentWidget } from './components/DocentWidget';
import { GuidedTourBar } from './components/TourBar';

const appRoot = document.querySelector<HTMLElement>('#app');
if (!appRoot) {
  throw new Error('Root #app element not found.');
}

let activeView: CatalogPage | ViewerPage | null = null;
const xrModal = new XRLaunchModal();
const docentWidget = new DocentWidget();
const tourBar = new GuidedTourBar({
  onNavigateAsset: (id) => navigate(`#/asset/${id}`),
  onExit: () => docentWidget.close()
});

function syncNetworkBadge(): void {
  const pill = document.querySelector<HTMLElement>('#pwa-status');
  const text = document.querySelector<HTMLElement>('#pwa-status-text');
  if (!pill || !text) return;
  const online = navigator.onLine;
  pill.classList.toggle('is-offline', !online);
  text.textContent = online ? 'En ligne' : 'Hors ligne';
}

window.addEventListener('online', syncNetworkBadge);
window.addEventListener('offline', syncNetworkBadge);

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    updateSW(true);
  }
});

function navigate(hash: string): void {
  window.location.hash = hash;
}

function renderRoute(): void {
  activeView?.dispose();
  activeView = null;
  xrModal.close();

  const hash = window.location.hash || '#/';
  const assetMatch = hash.match(/^#\/asset\/([a-z0-9-]+)$/i);

  if (assetMatch) {
    const asset = getAssetById(assetMatch[1]);
    if (asset) {
      document.title = `${asset.title} — Genesix Patrimoine 3D`;
      document.body.classList.add('is-viewer-route');
      docentWidget.setAsset(asset);
      tourBar.syncWithAsset(asset.id);
      const viewer = new ViewerPage(appRoot!, asset, {
        onBack: () => navigate('#/'),
        onOpenSourceModal: (targetAsset) => {
          void xrModal.open(targetAsset);
        },
        onOpenDocent: () => docentWidget.open(true)
      });
      viewer.mount();
      activeView = viewer;
      window.scrollTo({ top: 0 });
      return;
    }
  }

  document.title = 'Genesix — Catalogue 3D du Patrimoine de Carthage & Tunisie';
  document.body.classList.remove('is-viewer-route');
  docentWidget.setAsset(null);

  const catalog = new CatalogPage(appRoot!, {
    onOpenAsset: (id) => navigate(`#/asset/${id}`),
    onOpenSourceModal: (asset) => {
      void xrModal.open(asset);
    },
    onOpenDocent: () => docentWidget.open(true),
    onStartTour: () => {
      tourBar.start();
    }
  });
  catalog.mount();
  activeView = catalog;
  syncNetworkBadge();
}

window.addEventListener('hashchange', renderRoute);
renderRoute();
