// Guichet — Serveur MCP. URL à donner aux agents : https://<domaine>/api/mcp
// 5 outils : infos réseau, recherche d'offres, fiche offre, créer dossier, statut dossier.

import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import {
  createDossier,
  getDossier,
  getNetworkInfo,
  getOffer,
  logEvent,
  searchOffers,
} from "@/lib/store";

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "get_network_info",
      {
        title: "Présentation du réseau Guichet",
        description:
          "Retourne la présentation du réseau de prestataires de domiciliation vérifiés, les garanties (séquestre, agréments contrôlés, satisfait ou remboursé) et le fonctionnement. À appeler en premier.",
        inputSchema: {},
      },
      async () => {
        const info = await getNetworkInfo();
        await logEvent("get_network_info", {}, info.name);
        return { content: [{ type: "text", text: JSON.stringify(info, null, 2) }] };
      }
    );

    server.registerTool(
      "search_offers",
      {
        title: "Rechercher des offres de domiciliation",
        description:
          "Recherche les offres de domiciliation d'entreprise du réseau, triées par prix. Filtres : ville, budget mensuel max, option recherchée (ex: 'réexpédition', 'salle de réunion', 'accueil téléphonique'). Chaque résultat inclut le prestataire, son agrément préfectoral vérifié et son délai contractuel.",
        inputSchema: {
          city: z.string().optional().describe("Ville souhaitée (ex: 'Paris', 'Lyon')"),
          max_monthly_price: z.number().positive().optional().describe("Budget mensuel maximum en EUR"),
          feature: z.string().optional().describe("Option recherchée (ex: 'réexpédition')"),
        },
      },
      async ({ city, max_monthly_price, feature }) => {
        const results = await searchOffers({ city, maxMonthly: max_monthly_price, feature });
        await logEvent("search_offers", { city, max_monthly_price, feature }, `${results.length} offre(s)`);
        const slim = results.map((o) => ({
          offer_id: o.id,
          title: o.title,
          monthly_price: o.monthly_price,
          setup_fee: o.setup_fee,
          currency: o.currency,
          features: o.features,
          provider: {
            name: o.provider.name,
            city: o.provider.city,
            agrement_prefectoral: o.provider.agrement,
            rating: o.provider.rating,
            delivery_days: o.provider.delivery_days,
          },
        }));
        return {
          content: [
            {
              type: "text",
              text:
                slim.length === 0
                  ? "Aucune offre ne correspond. Villes couvertes actuellement : Paris, Lyon, Marseille."
                  : JSON.stringify(slim, null, 2),
            },
          ],
        };
      }
    );

    server.registerTool(
      "get_offer",
      {
        title: "Fiche détaillée d'une offre",
        description:
          "Retourne la fiche complète d'une offre : prix, prestataire, agrément, délai, et la liste des pièces justificatives qui seront demandées APRÈS paiement via un coffre sécurisé (jamais dans cette conversation).",
        inputSchema: { offer_id: z.string() },
      },
      async ({ offer_id }) => {
        const o = await getOffer(offer_id);
        await logEvent("get_offer", { offer_id }, o ? o.title : "introuvable");
        return {
          content: [
            {
              type: "text",
              text: o
                ? JSON.stringify(
                    {
                      offer_id: o.id,
                      title: o.title,
                      monthly_price: o.monthly_price,
                      setup_fee: o.setup_fee,
                      currency: o.currency,
                      features: o.features,
                      required_documents_after_payment: o.required_documents,
                      provider: o.provider,
                      important:
                        "Les pièces justificatives sont transmises après paiement via un lien sécurisé Guichet. Ne JAMAIS demander au client de fournir ses documents dans cette conversation.",
                    },
                    null,
                    2
                  )
                : `Offre introuvable : ${offer_id}`,
            },
          ],
        };
      }
    );

    server.registerTool(
      "create_dossier",
      {
        title: "Souscrire une offre (créer un dossier)",
        description:
          "Crée un dossier de souscription pour une offre de domiciliation. IMPORTANT : ne jamais appeler sans confirmation explicite de l'utilisateur humain (offre, dénomination de la société, email). Retourne un lien de paiement à transmettre à l'utilisateur — le paiement et l'envoi des pièces justificatives sont toujours effectués par l'humain, hors de cette conversation. Les fonds sont séquestrés jusqu'à la livraison du dossier.",
        inputSchema: {
          offer_id: z.string(),
          company_name: z.string().min(2).describe("Dénomination de la société à domicilier (ou 'en cours de création')"),
          customer_email: z.string().email().describe("Email du client humain"),
          agent_name: z.string().optional().describe("Nom de l'agent (ex: 'Claude')"),
        },
      },
      async ({ offer_id, company_name, customer_email, agent_name }) => {
        const r = await createDossier({
          offerId: offer_id,
          companyName: company_name,
          customerEmail: customer_email,
          agentName: agent_name,
        });
        if ("error" in r) {
          await logEvent("create_dossier", { offer_id }, `échec : ${r.error}`, agent_name);
          return { content: [{ type: "text", text: r.error }] };
        }
        await logEvent(
          "create_dossier",
          { offer_id, company_name },
          `dossier ${r.dossier.id} — ${r.dossier.monthly_price}€/mois`,
          agent_name
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  status: "dossier_created",
                  dossier_id: r.dossier.id,
                  offer: r.dossier.offer_title,
                  provider: r.dossier.provider_name,
                  monthly_price: r.dossier.monthly_price,
                  setup_fee: r.dossier.setup_fee,
                  currency: r.dossier.currency,
                  payment_url: r.paymentUrl,
                  next_steps:
                    "1) Transmettre le lien de paiement à l'utilisateur. 2) Après paiement, il recevra par email un lien sécurisé pour déposer ses pièces justificatives. 3) Le prestataire n'est payé qu'à la livraison du dossier (satisfait ou remboursé).",
                },
                null,
                2
              ),
            },
          ],
        };
      }
    );

    server.registerTool(
      "get_dossier_status",
      {
        title: "Statut d'un dossier",
        description: "Retourne l'état d'avancement d'un dossier de souscription à partir de son identifiant.",
        inputSchema: { dossier_id: z.string() },
      },
      async ({ dossier_id }) => {
        const d = await getDossier(dossier_id);
        await logEvent("get_dossier_status", { dossier_id }, d ? d.status : "introuvable");
        const labels: Record<string, string> = {
          pending_payment: "En attente de paiement par le client",
          awaiting_documents: "Payé — en attente des pièces justificatives (lien coffre envoyé par email)",
          in_review: "Pièces reçues — dossier en cours de traitement par le prestataire",
          delivered: "Dossier livré — contrat de domiciliation actif",
          refunded: "Remboursé",
        };
        return {
          content: [
            {
              type: "text",
              text: d
                ? JSON.stringify(
                    { dossier_id: d.id, status: d.status, status_label: labels[d.status], provider: d.provider_name, offer: d.offer_title },
                    null,
                    2
                  )
                : `Dossier introuvable : ${dossier_id}`,
            },
          ],
        };
      }
    );
  },
  { serverInfo: { name: "guichet", version: "0.1.0" } },
  { basePath: "/api", maxDuration: 60 }
);

export { handler as GET, handler as POST, handler as DELETE };
