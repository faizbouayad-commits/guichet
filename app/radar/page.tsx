// Radar : le trafic agent en temps réel — la donnée qui prouve (ou non) la demande.

import { getRadar, isDemoMode } from "@/lib/store";

export const dynamic = "force-dynamic";

function fmt(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
}

export default async function Radar() {
  const { events, dossiers, totals } = await getRadar();
  const demo = isDemoMode();

  return (
    <>
      <header className="topbar">
        <div className="wrap">
          <div className="brand">guichet<b>.</b> · radar</div>
          <span className={`mode-pill ${demo ? "demo" : ""}`}>{demo ? "mode démo" : "production"}</span>
        </div>
      </header>
      <main className="wrap">
        <div className="stats" style={{ marginTop: "28px" }}>
          <div className="stat"><div className="k">Requêtes agent</div><div className="v">{totals.requests}</div></div>
          <div className="stat"><div className="k">Recherches d&apos;offres</div><div className="v">{totals.searches}</div></div>
          <div className="stat"><div className="k">Dossiers créés</div><div className="v accent">{totals.dossiers}</div></div>
          <div className="stat"><div className="k">GMV (1er mois)</div><div className="v accent">{totals.gmv.toLocaleString("fr-FR")} €</div></div>
        </div>

        <section>
          <h2>Journal du trafic agent</h2>
          <div className="manifest">
            <table>
              <thead>
                <tr><th>Horodatage</th><th>Outil</th><th>Paramètres</th><th>Résultat</th></tr>
              </thead>
              <tbody>
                {events.length === 0 ? (
                  <tr><td colSpan={4} className="empty">Aucune requête. Connectez un agent à <code>/api/mcp</code>.</td></tr>
                ) : (
                  events.map((e) => (
                    <tr key={e.id}>
                      <td className="ts">{fmt(e.created_at)}</td>
                      <td className="tool">{e.tool}</td>
                      <td className="args">{JSON.stringify(e.args)}</td>
                      <td>{e.result_summary}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2>Dossiers</h2>
          <div className="manifest">
            <table>
              <thead>
                <tr><th>Réf.</th><th>Société</th><th>Prestataire</th><th>Agent</th><th>Statut</th></tr>
              </thead>
              <tbody>
                {dossiers.length === 0 ? (
                  <tr><td colSpan={5} className="empty">Aucun dossier.</td></tr>
                ) : (
                  dossiers.map((d) => (
                    <tr key={d.id}>
                      <td className="ts">{d.id}</td>
                      <td>{d.company_name}</td>
                      <td>{d.provider_name}</td>
                      <td>{d.agent_name ?? "—"}</td>
                      <td><span className={`badge ${d.status === "delivered" ? "ok" : "warn"}`}>{d.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
