/** Webhook receiver blocks (NET_WEBHOOK): their secret id and URL. */
import type { BlockData, PlanData } from "./types";

export const WEBHOOK = "NET_WEBHOOK";
/** Network receivers: input blocks fed by messages (MQTT, UDP, webhook). */
export const NET_IN_TYPES = /^NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE)$/;

/** Random, hard-to-guess webhook id (32 hex digits, like the server makes one). */
export function newWebhookId(rand: (bytes: Uint8Array) => Uint8Array = (b) => crypto.getRandomValues(b)): string {
  return Array.from(rand(new Uint8Array(16)), (x) => x.toString(16).padStart(2, "0")).join("");
}

/** Full URL of a webhook: ``base`` is the HA address (empty: the page's origin). */
export function webhookUrl(id: string, base: string): string {
  return `${base.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(id)}`;
}

/** Pasted or inserted webhook blocks get a new id: two blocks must not share one. */
export function freshWebhookIds(blocks: BlockData[], make: () => string = newWebhookId): void {
  for (const b of blocks) if (b.type === WEBHOOK) b.params = { ...b.params, webhook_id: make() };
}

/**
 * Take the ids the server made on save for webhook blocks without one (an imported plan, a block
 * from before ids were made in the editor). Returns how many were taken.
 */
export function adoptWebhookIds(plan: PlanData, saved: PlanData | undefined): number {
  if (!saved) return 0;
  const ids = new Map(saved.blocks.filter((b) => b.type === WEBHOOK).map((b) => [b.id, b.params?.webhook_id]));
  let n = 0;
  for (const b of plan.blocks) {
    const id = ids.get(b.id);
    if (b.type !== WEBHOOK || b.params?.webhook_id || typeof id !== "string" || !id) continue;
    b.params = { ...b.params, webhook_id: id };
    n++;
  }
  return n;
}
