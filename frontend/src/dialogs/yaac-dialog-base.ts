/** Shared dialog behavior: close on outside click, drag by the header, 50 % see-through mode. */

import { t } from "../i18n";
import { html, LitElement } from "lit";
import { state } from "lit/decorators.js";
import { ghostKey } from "../model/dialog-pos";
import { tapIgnored } from "../model/tap-guard";
import { installSelectOnFocus } from "../model/select-on-focus";

export class YaacDialogBase extends LitElement {
  @state() protected dx = 0;
  @state() protected dy = 0;
  @state() protected ghost = localStorage.getItem(ghostKey) === "1";
  private drag: { x: number; y: number; dx: number; dy: number } | null = null;

  private openedAt = 0;
  private static GUARDED = ["pointerdown", "pointerup", "click", "change", "touchstart", "touchend"];

  connectedCallback(): void {
    super.connectedCallback();
    installSelectOnFocus(); // (a touch on a field selects its text: settings forms, point sheets)
    this.openedAt = performance.now();
    // the tap that opened the sheet must not land in it (ghost tap): swallow input for a moment
    for (const ev of YaacDialogBase.GUARDED) this.addEventListener(ev, this.onGhost, true);
    this.addEventListener("pointerdown", this.onHostDown);
  }

  private onGhost = (e: Event) => {
    if (!tapIgnored(this.openedAt, performance.now())) return;
    e.stopPropagation();
    e.preventDefault();
  };

  disconnectedCallback(): void {
    for (const ev of YaacDialogBase.GUARDED) this.removeEventListener(ev, this.onGhost, true);
    this.removeEventListener("pointerdown", this.onHostDown);
    super.disconnectedCallback();
  }

  protected requestClose(): void {
    this.dispatchEvent(new CustomEvent("close"));
  }

  /** Click on the backdrop (outside the card) closes. */
  private onHostDown = (e: PointerEvent) => {
    if (e.composedPath()[0] === this) this.requestClose();
  };

  protected cardStyle(): string {
    return `transform:translate(${this.dx}px,${this.dy}px)`;
  }

  protected updated(): void {
    this.classList.toggle("ghost", this.ghost);
  }

  /** Header pointerdown starts moving the card (not on buttons). */
  protected onHeaderDown = (e: PointerEvent) => {
    if ((e.target as Element).closest("button") || e.button !== 0) return;
    if (window.matchMedia?.("(max-width: 600px)").matches) return; // full-screen on phones
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    this.drag = { x: e.clientX, y: e.clientY, dx: this.dx, dy: this.dy };
    const move = (ev: PointerEvent) => {
      if (!this.drag) return;
      this.dx = this.drag.dx + ev.clientX - this.drag.x;
      this.dy = this.drag.dy + ev.clientY - this.drag.y;
    };
    const up = () => {
      this.drag = null;
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  };

  protected ghostButton() {
    return html`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${t("Transparency 50 % (plan visible behind)")} aria-label=${t("Transparency 50 % (plan visible behind)")} aria-pressed=${this.ghost ? "true" : "false"}
      @click=${() => {
        this.ghost = !this.ghost;
        localStorage.setItem(ghostKey, this.ghost ? "1" : "0");
      }}>◐</button>`;
  }
}
