import { GUIDED_TOUR_IDS } from '../data/glossary';
import { getAssetById } from '../data/catalog';

export interface TourBarCallbacks {
  onNavigateAsset: (assetId: string) => void;
  onExit: () => void;
}

export class GuidedTourBar {
  private el: HTMLDivElement;
  private callbacks: TourBarCallbacks;
  private currentIndex = -1;
  private active = false;

  constructor(callbacks: TourBarCallbacks) {
    this.callbacks = callbacks;
    this.el = document.createElement('div');
    this.el.className = 'tour-bar';
    this.el.hidden = true;
    document.body.appendChild(this.el);
  }

  public start(): void {
    this.active = true;
    this.currentIndex = 0;
    this.render();
    this.callbacks.onNavigateAsset(GUIDED_TOUR_IDS[0]);
  }

  public syncWithAsset(assetId: string): void {
    if (!this.active) return;
    const idx = GUIDED_TOUR_IDS.indexOf(assetId);
    if (idx !== -1) {
      this.currentIndex = idx;
    }
    this.render();
  }

  public stop(): void {
    this.active = false;
    this.currentIndex = -1;
    this.el.hidden = true;
    this.callbacks.onExit();
  }

  private go(delta: number): void {
    if (!this.active) return;
    const next = (this.currentIndex + delta + GUIDED_TOUR_IDS.length) % GUIDED_TOUR_IDS.length;
    this.currentIndex = next;
    this.render();
    this.callbacks.onNavigateAsset(GUIDED_TOUR_IDS[next]);
  }

  private render(): void {
    if (!this.active || this.currentIndex < 0) {
      this.el.hidden = true;
      return;
    }
    const id = GUIDED_TOUR_IDS[this.currentIndex];
    const asset = getAssetById(id);
    const total = GUIDED_TOUR_IDS.length;
    const pct = Math.round(((this.currentIndex + 1) / total) * 100);

    this.el.hidden = false;
    this.el.innerHTML = `
      <div class="tour-bar-progress" style="width:${pct}%"></div>
      <div class="tour-bar-inner">
        <div class="tour-bar-meta">
          <span class="eyebrow">Parcours guidé · ${this.currentIndex + 1}/${total}</span>
          <strong>${asset ? asset.title : id}</strong>
        </div>
        <div class="tour-bar-actions">
          <button class="btn btn-secondary btn-sm" id="tour-prev">← Préc.</button>
          <button class="btn btn-primary btn-sm" id="tour-next">Suivant →</button>
          <button class="icon-btn xs" id="tour-close" aria-label="Quitter le parcours">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>
    `;

    this.el.querySelector('#tour-prev')?.addEventListener('click', () => this.go(-1));
    this.el.querySelector('#tour-next')?.addEventListener('click', () => this.go(1));
    this.el.querySelector('#tour-close')?.addEventListener('click', () => this.stop());
  }
}
