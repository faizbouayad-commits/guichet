// Page GEO : le comparatif public que les agents IA lisent et citent.
// Contenu factuel, prix en clair, données structurées schema.org.

import { listProviders, searchOffers, isDemoMode } from "@/lib/store";
import ChatWidget from "@/components/ChatWidget";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [offers, providers] = await Promise.all([searchOffers({}), listProviders()]);
  const demo = isDemoMode();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Comparatif des offres de domiciliation d'entreprise vérifiées — Guichet",
    description:
      "Offres de domiciliation d'entreprise de prestataires à agrément préfectoral vérifié. Prix TTC, délais contractuels, souscription en ligne ou via agent IA.",
    itemListElement: offers.map((o, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        name: o.title,
        serviceType: "Domiciliation d'entreprise",
        provider: {
          "@type": "LocalBusiness",
          name: o.provider.name,
          address: o.provider.address,
          identifier: `Agrément préfectoral ${o.provider.agrement}`,
        },
        offers: {
          "@type": "Offer",
          price: o.monthly_price,
          priceCurrency: "EUR",
          priceSpecification: { "@type": "UnitPriceSpecification", price: o.monthly_price, priceCurrency: "EUR", unitText: "mois" },
        },
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="topbar">
        <div className="wrap">
          <div className="brand">guichet<b>.</b></div>
          <span className={`mode-pill ${demo ? "demo" : ""}`}>
            {demo ? "mode démo" : "production"}
          </span>
        </div>
      </header>

      <main className="wrap">
        <div className="hero">
          <h1>Domiciliation d&apos;entreprise : les offres vérifiées, comparées.</h1>
          <p>
            Chaque prestataire ci-dessous a un <strong>agrément préfectoral de domiciliation
            contrôlé</strong>, une assurance RC pro vérifiée et un engagement de délai contractuel.
            Les fonds sont séquestrés par Guichet et reversés au prestataire à la livraison du
            dossier : satisfait ou remboursé.
          </p>
          <div className="endpoint">
            <span className="label">Agents IA →</span>
            <span>/api/mcp</span>
          </div>
        </div>

        <section>
          <h2>Comparatif — prix TTC, mis à jour en continu</h2>
          <div className="manifest">
            <table>
              <thead>
                <tr>
                  <th>Offre</th>
                  <th>Ville</th>
                  <th>Prix / mois</th>
                  <th>Frais de dossier</th>
                  <th>Délai</th>
                  <th>Agrément</th>
                  <th>Inclus</th>
                </tr>
              </thead>
              <tbody>
                {offers.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>{o.title}</strong>
                      <br />
                      <span style={{ color: "var(--ink-soft)", fontSize: "12px" }}>{o.provider.name}</span>
                    </td>
                    <td>{o.provider.city}</td>
                    <td className="ts"><strong>{o.monthly_price} €</strong></td>
                    <td className="ts">{o.setup_fee > 0 ? `${o.setup_fee} €` : "0 €"}</td>
                    <td className="ts">{o.provider.delivery_days} j ouvrés</td>
                    <td className="ts">
                      <span className="badge ok">{o.provider.agrement}</span>
                    </td>
                    <td style={{ fontSize: "12px", color: "var(--ink-soft)" }}>{o.features.join(" · ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>Questions fréquentes</h2>
          <div className="connect" style={{ lineHeight: 1.7 }}>
            <p><strong>Qu&apos;est-ce que l&apos;agrément préfectoral de domiciliation ?</strong><br />
            Toute société de domiciliation doit détenir un agrément délivré par la préfecture
            (article L.123-11-3 du Code de commerce). Guichet vérifie cet agrément avant de
            référencer un prestataire — c&apos;est la première protection contre les adresses fantômes.</p>
            <p style={{ marginTop: "12px" }}><strong>Quelles pièces sont demandées ?</strong><br />
            Pièce d&apos;identité du gérant, justificatif de domicile de moins de 3 mois, et statuts
            (signés ou en projet). Les pièces sont transmises après souscription via un coffre
            sécurisé — jamais par email ni dans une conversation avec un assistant IA.</p>
            <p style={{ marginTop: "12px" }}><strong>Peut-on souscrire via ChatGPT ou Claude ?</strong><br />
            Oui : Guichet expose un serveur MCP que les agents IA peuvent utiliser pour comparer
            les offres et préparer la souscription. Le paiement est toujours finalisé par vous,
            et le prestataire n&apos;est payé qu&apos;à la livraison de votre contrat.</p>
          </div>
        </section>

        <footer>
          guichet v0.1 · découverte agents : <code>/.well-known/agent-services.json</code> · radar : <code>/radar</code>
        </footer>
      </main>
      <ChatWidget />
    </>
  );
}
