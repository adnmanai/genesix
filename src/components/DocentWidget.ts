import { CatalogAsset } from '../types';
import { DocentMode, HeritageDocentEngine } from '../engine/docent';

interface ChatMessage {
  role: 'docent' | 'user';
  text: string;
}

export class DocentWidget {
  private container: HTMLDivElement;
  private docent: HeritageDocentEngine;
  private currentAsset: CatalogAsset | null = null;
  private mode: DocentMode = 'onsite';
  private isOpen = false;
  private messages: ChatMessage[] = [];
  private listEl: HTMLElement | null = null;
  private waveEl: HTMLElement | null = null;
  private speakBtnEl: HTMLButtonElement | null = null;

  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'docent-root';
    document.body.appendChild(this.container);

    this.docent = new HeritageDocentEngine({
      onStateChange: (speaking) => {
        this.waveEl?.classList.toggle('is-active', speaking);
        if (this.speakBtnEl) {
          this.speakBtnEl.textContent = speaking ? 'Arrêter la voix' : 'Écouter le guide';
        }
      }
    });

    this.renderShell();
  }

  public setAsset(asset: CatalogAsset | null): void {
    this.docent.stop();
    this.currentAsset = asset;
    this.messages = [
      {
        role: 'docent',
        text: this.docent.buildIntroScript(asset, this.mode)
      }
    ];
    this.renderHeader();
    this.renderMessages();
  }

  public open(autoSpeak = false): void {
    this.isOpen = true;
    this.container.classList.add('is-open');
    if (this.messages.length === 0) {
      this.messages = [
        { role: 'docent', text: this.docent.buildIntroScript(this.currentAsset, this.mode) }
      ];
      this.renderMessages();
    }
    if (autoSpeak) {
      const last = this.messages[this.messages.length - 1];
      if (last) this.docent.speak(last.text);
    }
  }

  public close(): void {
    this.isOpen = false;
    this.docent.stop();
    this.container.classList.remove('is-open');
  }

  public toggle(): void {
    if (this.isOpen) this.close();
    else this.open(false);
  }

  private switchMode(nextMode: DocentMode): void {
    if (this.mode === nextMode) return;
    this.mode = nextMode;
    this.container.querySelectorAll<HTMLButtonElement>('[data-docent-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.docentMode === nextMode);
    });
    const script = this.docent.buildIntroScript(this.currentAsset, this.mode);
    this.messages.push({ role: 'docent', text: script });
    this.renderMessages();
    if (this.docent.speaking) {
      this.docent.speak(script);
    }
  }

  private renderShell(): void {
    this.container.innerHTML = `
      <button class="docent-fab" id="docent-fab" aria-label="Ouvrir le guide vocal patrimonial">
        <span class="docent-fab-dot"></span>
        <span>Guide vocal</span>
      </button>

      <section class="docent-panel" role="dialog" aria-label="Guide vocal et conversationnel Genesix">
        <div class="docent-head">
          <div>
            <span class="eyebrow">Guide IA · Audio</span>
            <h3 id="docent-title">Musée Genesix</h3>
          </div>
          <button class="icon-btn xs" id="docent-close" aria-label="Fermer le guide">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="docent-mode-toggle" role="tablist" aria-label="Mode de narration">
          <button class="mode-btn is-active" data-docent-mode="onsite" role="tab">Visite sur place</button>
          <button class="mode-btn" data-docent-mode="deep" role="tab">Histoire approfondie</button>
        </div>

        <div class="docent-voice-bar">
          <div class="voice-wave" id="voice-wave" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <button class="btn btn-primary btn-sm" id="docent-speak-btn">Écouter le guide</button>
        </div>

        <div class="docent-messages" id="docent-messages"></div>

        <div class="docent-quick-chips" id="docent-quick-chips">
          <button data-q="Où se trouve cette pièce ?">Où le voir ?</button>
          <button data-q="Quelles sont les sources ?">Sources</button>
          <button data-q="Quels sont les droits légaux ?">Droits 3D</button>
          <button data-q="Donne-moi les détails techniques">Technique</button>
        </div>

        <form class="docent-form" id="docent-form">
          <input
            type="text"
            id="docent-input"
            placeholder="Posez une question sur l’œuvre..."
            aria-label="Poser une question au guide"
          />
          <button type="submit" class="docent-send" aria-label="Envoyer">→</button>
        </form>
      </section>
    `;

    this.listEl = this.container.querySelector('#docent-messages');
    this.waveEl = this.container.querySelector('#voice-wave');
    this.speakBtnEl = this.container.querySelector('#docent-speak-btn');

    this.container.querySelector('#docent-fab')?.addEventListener('click', () => this.toggle());
    this.container.querySelector('#docent-close')?.addEventListener('click', () => this.close());

    this.container.querySelectorAll<HTMLButtonElement>('[data-docent-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.switchMode(btn.dataset.docentMode as DocentMode);
      });
    });

    this.speakBtnEl?.addEventListener('click', () => {
      if (this.docent.speaking) {
        this.docent.stop();
        return;
      }
      const latestDocent = [...this.messages].reverse().find((m) => m.role === 'docent');
      this.docent.speak(
        latestDocent?.text || this.docent.buildIntroScript(this.currentAsset, this.mode)
      );
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.q;
        if (q) this.ask(q);
      });
    });

    const form = this.container.querySelector<HTMLFormElement>('#docent-form');
    const input = this.container.querySelector<HTMLInputElement>('#docent-input');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input) return;
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      this.ask(text);
    });
  }

  private renderHeader(): void {
    const titleEl = this.container.querySelector('#docent-title');
    if (titleEl) {
      titleEl.textContent = this.currentAsset ? this.currentAsset.title : 'Musée Genesix';
    }
  }

  private ask(question: string): void {
    this.messages.push({ role: 'user', text: question });
    const answer = this.docent.answerQuestion(question, this.currentAsset, this.mode);
    this.messages.push({ role: 'docent', text: answer });
    this.renderMessages();
    this.docent.speak(answer);
  }

  private renderMessages(): void {
    if (!this.listEl) return;
    this.listEl.innerHTML = this.messages
      .map(
        (m) => `
      <div class="docent-msg is-${m.role}">
        <p>${m.text}</p>
      </div>`
      )
      .join('');
    this.listEl.scrollTop = this.listEl.scrollHeight;
  }
}
