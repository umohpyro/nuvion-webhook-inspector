import "server-only";
import { Nuvion, type Webhook as SdkWebhook, type WebhookLog as SdkWebhookLog } from "@umohpyro/nuvion";
import { getConfig } from "@/lib/config";
import { pickable } from "@/lib/entities";

/** The SDK client for a given key, for the Settings page while the visitor is still connecting. */
export const nuvionAs = (apiKey: string) => new Nuvion({ apiKey, environment: "sandbox" });

/** The SDK client with the visitor's own key. Server-only: the key never reaches the browser. */
export const nuvion = async () => nuvionAs((await getConfig()).apiKey);

/** The entities a visitor can pick from. A key's accounts, asked for without `entity_id`, are its own entity's. */
export async function listEntities(apiKey: string) {
  const api = nuvionAs(apiKey);
  const [accounts, listed] = await Promise.all([api.accounts.list({ limit: 1 }), api.entities.list({ limit: 50 })]);
  const ownId = accounts.data[0]?.entity_id;
  return pickable(ownId ? (await api.entities.get(ownId)).entity : undefined, listed.data);
}

/* ---------- Types: only the fields this app reads ---------- */

export interface Webhook extends SdkWebhook {
  id: string;
  url: string;
  description?: string;
  /** Present only in the response that creates the webhook or rotates its secret. */
  secret?: string;
  created: number;
}

export interface WebhookLog extends SdkWebhookLog {
  id: string;
  event_id: string;
  entity_webhook_id: string;
  url: string;
  request: { headers: Record<string, string>; body: unknown };
  duration: { request_sent: number; response_received: number };
  created: number;
}
