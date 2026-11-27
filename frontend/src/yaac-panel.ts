import { LitElement, html, css } from "lit";
import { property } from "lit/decorators.js";

export class YaacPanel extends LitElement {
  @property({ attribute: false }) hass: unknown;
  @property({ type: Boolean }) narrow = false;

  static styles = css`
    :host { display: block; padding: 16px; color: var(--primary-text-color); }
  `;

  render() {
    return html`<h2>YAAC – Yet Another Automation Canvas</h2><p>Leeres Panel (Phase 0).</p>`;
  }
}

customElements.define("yaac-panel", YaacPanel);
