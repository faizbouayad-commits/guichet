"use client";

// Widget Assistant Guichet — bulle flottante en bas à droite du site public.
// Claudinette parle ; l'agent compare et souscrit. Elle n'installe rien.

import { useEffect, useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Domiciliation à Paris à moins de 30 €",
  "Quelles garanties offrez-vous ?",
  "Quelles pièces faudra-t-il fournir ?",
];

// Transforme les URLs en liens cliquables (notamment le lien de paiement)
function renderWithLinks(text: string) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g);
  return parts.map((p, i) =>
    /^https?:\/\//.test(p) ? (
      <a key={i} href={p} target="_blank" rel="noopener noreferrer">
        {p.includes("/dossiers/") ? "→ Finaliser le paiement" : p}
      </a>
    ) : (
      <span key={i}>{p}</span>
    )
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Bonjour ! Je suis l'assistant Guichet. Dites-moi dans quelle ville vous cherchez une domiciliation et votre budget — je compare les prestataires vérifiés et je peux souscrire pour vous.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.reply ?? data.error ?? "…" },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Connexion impossible. Réessayez." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        className="cw-bubble"
        onClick={() => setOpen(!open)}
        aria-label="Ouvrir l'assistant Guichet"
      >
        {open ? "×" : "Assistant"}
      </button>

      {open && (
        <div className="cw-panel">
          <div className="cw-head">
            <strong>Assistant Guichet</strong>
            <span>comparez & souscrivez en direct</span>
          </div>
          <div className="cw-msgs">
            {messages.map((m, i) => (
              <div key={i} className={`cw-msg ${m.role}`}>
                {renderWithLinks(m.content)}
              </div>
            ))}
            {loading && <div className="cw-msg assistant cw-typing">…</div>}
            {messages.length === 1 && (
              <div className="cw-suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>
          <form
            className="cw-input"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Votre besoin…"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()}>
              Envoyer
            </button>
          </form>
          <div className="cw-foot">
            Paiement toujours finalisé par vous · pièces via coffre sécurisé, jamais ici
          </div>
        </div>
      )}
    </>
  );
}
