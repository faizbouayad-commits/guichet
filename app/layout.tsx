import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guichet — Les services administratifs, souscriptibles par les agents IA",
  description:
    "Réseau de prestataires de domiciliation vérifiés, transactable via MCP.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
