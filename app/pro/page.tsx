// Back-office prestataire (V1 : vue unique, multi-tenant en M2).
// Le bouton "Marquer livré" matérialise la libération du séquestre.

import { listDossiers } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Pro() {
  const dossiers = await listDossiers();

  return (
    <>
      <header className="topbar">
        <div className="wrap">
          <div className="brand">guichet<b>.</b> · espace prestataire</div>
        </div>
      </header>
      <main className="wrap">
        <div className="hero">
          <h1>Dossiers reçus</h1>
          <p>
            Les fonds de chaque dossier sont séquestrés par Guichet. Ils vous sont reversés
            (moins la commission) dès que vous marquez le dossier comme livré.
          </p>
        </div>

        <div className="manifest">
          <table>
            <thead>
              <tr>
                <th>Réf.</th>
                <th>Société</th>
                <th>Offre</th>
                <th>Montant séquestré</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {dossiers.length === 0 ? (
                <tr><td colSpan={6} className="empty">Aucun dossier pour l&apos;instant.</td></tr>
              ) : (
                dossiers.map((d) => (
                  <tr key={d.id}>
                    <td className="ts">{d.id}</td>
                    <td><strong>{d.company_name}</strong></td>
                    <td>{d.offer_title}</td>
                    <td className="ts">{(d.monthly_price + d.setup_fee).toLocaleString("fr-FR")} €</td>
                    <td>
                      <span className={`badge ${d.status === "delivered" ? "ok" : "warn"}`}>
                        {d.status}
                      </span>
                    </td>
                    <td>
                      {d.status === "in_review" ? (
                        <form action={`/api/dossiers/${d.id}/deliver`} method="post">
                          <button className="pay-btn small" type="submit">Marquer livré → libérer les fonds</button>
                        </form>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
