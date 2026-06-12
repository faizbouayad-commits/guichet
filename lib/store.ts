// Couche de données Guichet — Supabase si configuré, mémoire sinon (dev local).

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEMO_NETWORK, DEMO_OFFERS, DEMO_PROVIDERS } from "./demo-data";
import type { AgentEvent, Dossier, NetworkInfo, Offer, Provider } from "./types";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase: SupabaseClient | null = null;
function db(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  if (!supabase) supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  return supabase;
}
export const isDemoMode = () => db() === null;

type Mem = { dossiers: Dossier[]; events: AgentEvent[] };
const g = globalThis as unknown as { __guichet?: Mem };
const mem = (): Mem => (g.__guichet ??= { dossiers: [], events: [] });

const uid = (p: string) =>
  `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// ---------- lecture catalogue ----------
export async function getNetworkInfo(): Promise<NetworkInfo> {
  return DEMO_NETWORK; // V1 : info réseau statique (édition via code)
}

export async function listProviders(): Promise<Provider[]> {
  const d = db();
  if (d) {
    const { data } = await d.from("providers").select("*").eq("verified", true);
    return (data as Provider[]) ?? [];
  }
  return DEMO_PROVIDERS;
}

export async function getProvider(id: string): Promise<Provider | null> {
  return (await listProviders()).find((p) => p.id === id) ?? null;
}

export async function searchOffers(opts: {
  city?: string;
  maxMonthly?: number;
  feature?: string;
}): Promise<(Offer & { provider: Provider })[]> {
  const d = db();
  let offers: Offer[];
  if (d) {
    let q = d.from("offers").select("*");
    if (opts.maxMonthly) q = q.lte("monthly_price", opts.maxMonthly);
    offers = ((await q).data as Offer[]) ?? [];
  } else {
    offers = DEMO_OFFERS.filter(
      (o) => !opts.maxMonthly || o.monthly_price <= opts.maxMonthly
    );
  }
  const providers = await listProviders();
  let joined = offers
    .map((o) => ({ ...o, provider: providers.find((p) => p.id === o.provider_id)! }))
    .filter((o) => o.provider);
  if (opts.city) {
    const c = opts.city.toLowerCase();
    joined = joined.filter((o) => o.provider.city.toLowerCase().includes(c));
  }
  if (opts.feature) {
    const f = opts.feature.toLowerCase();
    joined = joined.filter((o) =>
      o.features.some((x) => x.toLowerCase().includes(f))
    );
  }
  return joined.sort((a, b) => a.monthly_price - b.monthly_price);
}

export async function getOffer(id: string): Promise<(Offer & { provider: Provider }) | null> {
  const all = await searchOffers({});
  return all.find((o) => o.id === id) ?? null;
}

// ---------- dossiers ----------
export async function createDossier(input: {
  offerId: string;
  companyName: string;
  customerEmail: string;
  agentName?: string;
}): Promise<{ dossier: Dossier; paymentUrl: string } | { error: string }> {
  const offer = await getOffer(input.offerId);
  if (!offer) return { error: `Offre introuvable : ${input.offerId}` };

  const dossier: Dossier = {
    id: uid("dos"),
    offer_id: offer.id,
    provider_id: offer.provider_id,
    provider_name: offer.provider.name,
    offer_title: offer.title,
    monthly_price: offer.monthly_price,
    setup_fee: offer.setup_fee,
    currency: offer.currency,
    company_name: input.companyName,
    customer_email: input.customerEmail,
    status: "pending_payment",
    agent_name: input.agentName,
    documents_received: [],
    created_at: new Date().toISOString(),
  };

  const d = db();
  if (d) await d.from("dossiers").insert(dossier);
  else mem().dossiers.unshift(dossier);

  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const paymentUrl = process.env.STRIPE_PAYMENT_LINK
    ? `${process.env.STRIPE_PAYMENT_LINK}?client_reference_id=${dossier.id}`
    : `${base}/dossiers/${dossier.id}`;

  return { dossier, paymentUrl };
}

export async function getDossier(id: string): Promise<Dossier | null> {
  const d = db();
  if (d) {
    const { data } = await d.from("dossiers").select("*").eq("id", id).single();
    return (data as Dossier) ?? null;
  }
  return mem().dossiers.find((x) => x.id === id) ?? null;
}

export async function updateDossierStatus(
  id: string,
  status: Dossier["status"]
): Promise<Dossier | null> {
  const d = db();
  if (d) {
    const { data } = await d
      .from("dossiers")
      .update({ status })
      .eq("id", id)
      .select()
      .single();
    return (data as Dossier) ?? null;
  }
  const x = mem().dossiers.find((x) => x.id === id);
  if (x) x.status = status;
  return x ?? null;
}

export async function listDossiers(providerId?: string): Promise<Dossier[]> {
  const d = db();
  if (d) {
    let q = d.from("dossiers").select("*").order("created_at", { ascending: false }).limit(100);
    if (providerId) q = q.eq("provider_id", providerId);
    return ((await q).data as Dossier[]) ?? [];
  }
  return providerId
    ? mem().dossiers.filter((x) => x.provider_id === providerId)
    : mem().dossiers;
}

// ---------- radar ----------
export async function logEvent(
  tool: string,
  args: Record<string, unknown>,
  resultSummary: string,
  agentName?: string
): Promise<void> {
  const e: AgentEvent = {
    id: uid("evt"),
    tool,
    args,
    result_summary: resultSummary,
    agent_name: agentName,
    created_at: new Date().toISOString(),
  };
  const d = db();
  if (d) await d.from("agent_events").insert(e);
  else {
    mem().events.unshift(e);
    if (mem().events.length > 500) mem().events.length = 500;
  }
}

export async function getRadar(): Promise<{
  events: AgentEvent[];
  dossiers: Dossier[];
  totals: { requests: number; searches: number; dossiers: number; gmv: number };
}> {
  const d = db();
  let events: AgentEvent[], dossiers: Dossier[];
  if (d) {
    const [e, o] = await Promise.all([
      d.from("agent_events").select("*").order("created_at", { ascending: false }).limit(100),
      d.from("dossiers").select("*").order("created_at", { ascending: false }).limit(50),
    ]);
    events = (e.data as AgentEvent[]) ?? [];
    dossiers = (o.data as Dossier[]) ?? [];
  } else {
    events = mem().events.slice(0, 100);
    dossiers = mem().dossiers.slice(0, 50);
  }
  return {
    events,
    dossiers,
    totals: {
      requests: events.length,
      searches: events.filter((e) => e.tool === "search_offers").length,
      dossiers: dossiers.length,
      gmv: Math.round(
        dossiers.reduce((s, x) => s + x.monthly_price + x.setup_fee, 0) * 100
      ) / 100,
    },
  };
}
