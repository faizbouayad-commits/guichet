// Transitions d'état du dossier (V1 démo).
// /api/dossiers/[id]/pay        → pending_payment → awaiting_documents (remplacé par webhook Stripe en prod)
// /api/dossiers/[id]/documents  → awaiting_documents → in_review
// /api/dossiers/[id]/deliver    → in_review → delivered (déclenché par le prestataire ; libère les fonds)

import { NextResponse } from "next/server";
import { getDossier, logEvent, updateDossierStatus } from "@/lib/store";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; action: string }> }
) {
  const { id, action } = await params;
  const dossier = await getDossier(id);
  if (!dossier) return NextResponse.json({ error: "dossier introuvable" }, { status: 404 });

  const transitions: Record<string, { from: string; to: "awaiting_documents" | "in_review" | "delivered" }> = {
    pay: { from: "pending_payment", to: "awaiting_documents" },
    documents: { from: "awaiting_documents", to: "in_review" },
    deliver: { from: "in_review", to: "delivered" },
  };

  const t = transitions[action];
  if (!t) return NextResponse.json({ error: "action inconnue" }, { status: 400 });
  if (dossier.status !== t.from)
    return NextResponse.json({ error: `transition invalide depuis ${dossier.status}` }, { status: 409 });

  await updateDossierStatus(id, t.to);
  await logEvent(`dossier_${action}`, { dossier_id: id }, `→ ${t.to}`);

  const back = action === "deliver" ? "/pro" : `/dossiers/${id}`;
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? new URL(request.url).origin;
  return NextResponse.redirect(new URL(back, base), 303);
}
