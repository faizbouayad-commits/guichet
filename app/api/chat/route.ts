// /api/chat — le cerveau du widget. Boucle agentique : Claude décide, le serveur exécute.
// Nécessite ANTHROPIC_API_KEY dans les variables d'environnement.

import { NextResponse } from "next/server";
import { AGENT_NAME, executeTool, SYSTEM_PROMPT, TOOL_DEFINITIONS } from "@/lib/agent-tools";

export const maxDuration = 60;

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";
const MAX_TURNS = 6;

type ChatMessage = { role: "user" | "assistant"; content: unknown };

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      reply:
        "L'assistant n'est pas encore activé : ajoutez la variable d'environnement ANTHROPIC_API_KEY dans Vercel, puis redéployez.",
    });
  }

  let body: { messages?: { role: "user" | "assistant"; content: string }[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  const history = (body.messages ?? []).slice(-20); // borne l'historique
  if (history.length === 0 || history[history.length - 1].role !== "user") {
    return NextResponse.json({ error: "dernier message utilisateur manquant" }, { status: 400 });
  }

  const messages: ChatMessage[] = history.map((m) => ({ role: m.role, content: m.content }));

  try {
    for (let turn = 0; turn < MAX_TURNS; turn++) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          tools: TOOL_DEFINITIONS,
          messages,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        console.error("Anthropic API error:", res.status, err.slice(0, 300));
        return NextResponse.json({
          reply: "Petit souci technique de mon côté. Réessayez dans un instant.",
        });
      }

      const data = await res.json();
      const content: { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown> }[] =
        data.content ?? [];

      if (data.stop_reason !== "tool_use") {
        const text = content
          .filter((b) => b.type === "text")
          .map((b) => b.text)
          .join("\n")
          .trim();
        return NextResponse.json({ reply: text || "…" });
      }

      // Exécuter les outils demandés, renvoyer les résultats à Claude
      messages.push({ role: "assistant", content });
      const toolResults = [];
      for (const block of content) {
        if (block.type === "tool_use" && block.name && block.id) {
          const result = await executeTool(block.name, block.input ?? {});
          toolResults.push({
            type: "tool_result",
            tool_use_id: block.id,
            content: result,
          });
        }
      }
      messages.push({ role: "user", content: toolResults });
    }

    return NextResponse.json({
      reply:
        "Je n'ai pas réussi à conclure cette demande. Reformulez, ou contactez-nous directement.",
    });
  } catch (e) {
    console.error("chat route error:", e, "agent:", AGENT_NAME);
    return NextResponse.json({
      reply: "Petit souci technique de mon côté. Réessayez dans un instant.",
    });
  }
}
