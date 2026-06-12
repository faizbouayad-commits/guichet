// Découverte : un agent qui visite le site trouve le serveur MCP et les garanties.
import { NextResponse } from "next/server";
import { getNetworkInfo, listProviders } from "@/lib/store";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const [info, providers] = await Promise.all([getNetworkInfo(), listProviders()]);
  return NextResponse.json({
    schema: "agent-services/0.1",
    name: info.name,
    description: info.description,
    service_types: ["domiciliation"],
    cities: [...new Set(providers.map((p) => p.city))],
    guarantees: info.guarantees,
    mcp: {
      transport: "streamable-http",
      url: `${origin}/api/mcp`,
      tools: ["get_network_info", "search_offers", "get_offer", "create_dossier", "get_dossier_status"],
    },
    policies: {
      payments: "Le paiement est toujours finalisé par l'humain ; fonds séquestrés jusqu'à livraison.",
      documents: "Pièces justificatives via coffre sécurisé uniquement, jamais dans le chat.",
    },
  });
}
