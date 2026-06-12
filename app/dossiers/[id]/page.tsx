// Page dossier = lien de paiement (stub V1) + coffre documents.
// En production : Stripe Checkout/Connect remplace le stub, l'upload va vers Supabase Storage.

import { getDossier, getOffer } from "@/lib/store";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "En attente de paiement",
  awaiting_documents: "Payé — pièces justificatives attendues",
  in_review: "Dossier en cours de traitement",
  delivered: "Dossier livré — contrat actif",
  refunded: "Remboursé",
};

export default async function DossierPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dossier = await getDossier(id);

  if (!dossier) {
    return (
      <main className="order-card">
        <h1>Dossier introuvable</h1>
        <p className="sub">La référence {id} n&apos;existe pas. En mode démo, les dossiers sont perdus au redémarrage.</p>
      </main>
    );
  }

  const offer = await getOffer(dossier.offer_id);

  return (
    <main className="order-card">
      <h1>Dossier de domiciliation</h1>
      <p className="sub">
        {dossier.offer_title} · {dossier.provider_name} · réf. {dossier.id}
        {dossier.agent_name ? ` · préparé par ${dossier.agent_name}` : ""}
      </p>

      <div className="order-row"><span className="k">Société</span><span className="v">{dossier.company_name}</span></div>
      <div className="order-row"><span className="k">Abonnement</span><span className="v">{dossier.monthly_price} €/mois</span></div>
      <div className="order-row"><span className="k">Frais de dossier</span><span className="v">{dossier.setup_fee} €</span></div>
      <div className="order-row"><span className="k">Statut</span><span className="v">{STATUS_LABELS[dossier.status]}</span></div>

      {dossier.status === "pending_payment" && (
        <form action={`/api/dossiers/${dossier.id}/pay`} method="post">
          <button className="pay-btn" type="submit">
            Payer {dossier.monthly_price + dossier.setup_fee} € (1er mois + frais) — démo
          </button>
        </form>
      )}

      {dossier.status === "awaiting_documents" && offer && (
        <div className="pay-note">
          <strong>Coffre sécurisé — pièces à déposer :</strong>
          <ul style={{ margin: "8px 0 0 18px" }}>
            {offer.required_documents.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <form action={`/api/dossiers/${dossier.id}/documents`} method="post" style={{ marginTop: "10px" }}>
            <button className="pay-btn" type="submit">Simuler le dépôt des pièces (démo)</button>
          </form>
          <p style={{ marginTop: "8px", fontSize: "12px" }}>
            En production : upload chiffré (Supabase Storage), accès prestataire limité à ce
            dossier, purge automatique 30 jours après livraison. Jamais de pièces par email ou par chat.
          </p>
        </div>
      )}

      {dossier.status === "in_review" && (
        <div className="pay-note">
          Pièces reçues. {dossier.provider_name} traite votre dossier (délai contractuel).
          Vos fonds restent séquestrés par Guichet jusqu&apos;à la livraison.
        </div>
      )}

      {dossier.status === "delivered" && (
        <div className="pay-note" style={{ background: "#e6f4ec", color: "#1a7f4b" }}>
          Contrat de domiciliation actif. Le prestataire a été payé. Bienvenue à votre nouvelle adresse !
        </div>
      )}
    </main>
  );
}
