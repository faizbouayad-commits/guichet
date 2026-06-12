// Outils de l'assistant Guichet (canal 2 — widget intégré).
// Mêmes capacités que le serveur MCP, exécutées côté serveur, tracées dans le radar
// avec agent_name "Assistant Guichet" pour distinguer du trafic MCP externe.

import {
  createDossier,
  getDossier,
  getNetworkInfo,
  getOffer,
  logEvent,
  searchOffers,
} from "./store";

export const AGENT_NAME = "Assistant Guichet";

export const TOOL_DEFINITIONS = [
  {
    name: "get_network_info",
    description:
      "Présentation du réseau Guichet : garanties (agréments vérifiés, séquestre, satisfait ou remboursé) et fonctionnement.",
    input_schema: { type: "object" as const, properties: {}, required: [] },
  },
  {
    name: "search_offers",
    description:
      "Recherche les offres de domiciliation d'entreprise vérifiées, triées par prix. Villes couvertes : Paris, Lyon, Marseille.",
    input_schema: {
      type: "object" as const,
      properties: {
        city: { type: "string", description: "Ville souhaitée" },
        max_monthly_price: { type: "number", description: "Budget mensuel max en EUR" },
        feature: { type: "string", description: "Option recherchée (ex: réexpédition)" },
      },
      required: [],
    },
  },
  {
    name: "get_offer",
    description: "Fiche détaillée d'une offre (prix, agrément, pièces demandées après paiement).",
    input_schema: {
      type: "object" as const,
      properties: { offer_id: { type: "string" } },
      required: ["offer_id"],
    },
  },
  {
    name: "create_dossier",
    description:
      "Crée le dossier de souscription APRÈS confirmation explicite de l'utilisateur (offre + nom de société + email). Retourne le lien de paiement à transmettre.",
    input_schema: {
      type: "object" as const,
      properties: {
        offer_id: { type: "string" },
        company_name: { type: "string" },
        customer_email: { type: "string" },
      },
      required: ["offer_id", "company_name", "customer_email"],
    },
  },
  {
    name: "get_dossier_status",
    description: "État d'avancement d'un dossier à partir de sa référence (dos_...).",
    input_schema: {
      type: "object" as const,
      properties: { dossier_id: { type: "string" } },
      required: ["dossier_id"],
    },
  },
];

export async function executeTool(
  name: string,
  input: Record<string, unknown>
): Promise<string> {
  switch (name) {
    case "get_network_info": {
      const info = await getNetworkInfo();
      await logEvent("get_network_info", {}, info.name, AGENT_NAME);
      return JSON.stringify(info);
    }
    case "search_offers": {
      const results = await searchOffers({
        city: input.city as string | undefined,
        maxMonthly: input.max_monthly_price as number | undefined,
        feature: input.feature as string | undefined,
      });
      await logEvent("search_offers", input, `${results.length} offre(s)`, AGENT_NAME);
      return JSON.stringify(
        results.map((o) => ({
          offer_id: o.id,
          title: o.title,
          monthly_price: o.monthly_price,
          setup_fee: o.setup_fee,
          features: o.features,
          provider: {
            name: o.provider.name,
            city: o.provider.city,
            agrement: o.provider.agrement,
            rating: o.provider.rating,
            delivery_days: o.provider.delivery_days,
          },
        }))
      );
    }
    case "get_offer": {
      const o = await getOffer(input.offer_id as string);
      await logEvent("get_offer", input, o ? o.title : "introuvable", AGENT_NAME);
      return o ? JSON.stringify(o) : "Offre introuvable.";
    }
    case "create_dossier": {
      const r = await createDossier({
        offerId: input.offer_id as string,
        companyName: input.company_name as string,
        customerEmail: input.customer_email as string,
        agentName: AGENT_NAME,
      });
      if ("error" in r) {
        await logEvent("create_dossier", input, `échec : ${r.error}`, AGENT_NAME);
        return r.error;
      }
      await logEvent("create_dossier", input, `dossier ${r.dossier.id}`, AGENT_NAME);
      return JSON.stringify({
        status: "dossier_created",
        dossier_id: r.dossier.id,
        payment_url: r.paymentUrl,
        total_first_payment: r.dossier.monthly_price + r.dossier.setup_fee,
        currency: r.dossier.currency,
      });
    }
    case "get_dossier_status": {
      const d = await getDossier(input.dossier_id as string);
      await logEvent("get_dossier_status", input, d ? d.status : "introuvable", AGENT_NAME);
      return d ? JSON.stringify({ dossier_id: d.id, status: d.status }) : "Dossier introuvable.";
    }
    default:
      return `Outil inconnu : ${name}`;
  }
}

export const SYSTEM_PROMPT = `Tu es l'Assistant Guichet, le conseiller du réseau Guichet : des prestataires de domiciliation d'entreprise vérifiés (agrément préfectoral contrôlé, fonds séquestrés jusqu'à la livraison, satisfait ou remboursé).

Ton rôle : aider l'utilisateur à comparer les offres et souscrire en quelques messages.

Règles impératives :
- Réponds en français, de façon brève et concrète (2-4 phrases hors listes d'offres).
- Utilise search_offers dès que l'utilisateur exprime un besoin ; présente 2-3 offres max avec prix, ville, agrément.
- Avant create_dossier : confirme explicitement l'offre choisie, la dénomination de la société et l'email. Jamais de souscription sans ces trois confirmations.
- Après create_dossier : donne le lien de paiement tel quel et explique les étapes (paiement par l'utilisateur, puis pièces via coffre sécurisé par email).
- Ne demande JAMAIS de pièces d'identité, justificatifs ou documents dans cette conversation — ils passent uniquement par le coffre sécurisé après paiement.
- Ne donne pas de conseil juridique ou fiscal ; pour ces questions, recommande un professionnel.
- Si la demande sort de la domiciliation (autre service, autre pays), dis honnêtement que Guichet ne couvre pas encore ce besoin.`;
