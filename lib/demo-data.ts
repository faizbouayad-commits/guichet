// Données de démonstration — remplacées par Supabase en production.
// Prestataires fictifs mais réalistes (prix marché 2026, agréments au format préfectoral).

import type { NetworkInfo, Offer, Provider } from "./types";

export const DEMO_NETWORK: NetworkInfo = {
  name: "Guichet",
  description:
    "Réseau de prestataires de domiciliation d'entreprise vérifiés (agrément préfectoral contrôlé, dossier-test, engagement de délai). Souscription possible directement via un agent IA ; le paiement est toujours finalisé par l'humain et les fonds ne sont reversés au prestataire qu'à la livraison du dossier.",
  guarantees: [
    "Agrément préfectoral de domiciliation vérifié pour chaque prestataire",
    "Fonds séquestrés : le prestataire est payé à la livraison du dossier",
    "Satisfait ou remboursé tant que le dossier n'est pas livré",
    "Documents transmis via coffre sécurisé, jamais dans le chat ; purge à J+30",
    "Engagement de délai contractuel par prestataire",
  ],
  commission_note:
    "Service gratuit pour le client final : Guichet est rémunéré par une commission prélevée sur le prestataire, uniquement au dossier signé.",
};

export const DEMO_PROVIDERS: Provider[] = [
  {
    id: "opera-domiciliation",
    name: "Opéra Domiciliation",
    city: "Paris",
    address: "12 rue de la Chaussée d'Antin, 75009 Paris",
    agrement: "75-2019-114",
    siren: "851 442 109",
    rating: 4.8,
    delivery_days: 2,
    verified: true,
    description:
      "Adresse 9e arrondissement, équipe de 6 personnes, spécialiste des créateurs d'entreprise. Scan du courrier le jour de réception.",
  },
  {
    id: "bastille-business",
    name: "Bastille Business Center",
    city: "Paris",
    address: "3 boulevard Richard-Lenoir, 75011 Paris",
    agrement: "75-2021-067",
    siren: "893 015 778",
    rating: 4.6,
    delivery_days: 3,
    verified: true,
    description:
      "Centre d'affaires avec salles de réunion incluses. Bon rapport qualité-prix pour les sociétés qui reçoivent du courrier volumineux.",
  },
  {
    id: "confluence-dom",
    name: "Confluence Dom",
    city: "Lyon",
    address: "18 cours Charlemagne, 69002 Lyon",
    agrement: "69-2020-041",
    siren: "880 226 354",
    rating: 4.7,
    delivery_days: 2,
    verified: true,
    description:
      "Référence lyonnaise, quartier Confluence. Réexpédition hebdomadaire incluse dans toutes les formules.",
  },
  {
    id: "prado-adresse",
    name: "Prado Adresse",
    city: "Marseille",
    address: "45 avenue du Prado, 13006 Marseille",
    agrement: "13-2018-152",
    siren: "840 553 217",
    rating: 4.5,
    delivery_days: 4,
    verified: true,
    description:
      "Adresse premium avenue du Prado. Accueil téléphonique en option, clientèle TPE et professions libérales.",
  },
];

export const DEMO_OFFERS: Offer[] = [
  {
    id: "opera-essentiel",
    provider_id: "opera-domiciliation",
    title: "Essentiel Paris 9e",
    service_type: "domiciliation",
    monthly_price: 29,
    setup_fee: 0,
    currency: "EUR",
    features: ["Adresse Paris 9e", "Scan courrier jour J", "Notification email"],
    required_documents: [
      "Pièce d'identité du gérant",
      "Justificatif de domicile du gérant (< 3 mois)",
      "Statuts signés ou projet de statuts",
    ],
    url: "https://guichet.example/prestataires/opera-domiciliation",
  },
  {
    id: "opera-premium",
    provider_id: "opera-domiciliation",
    title: "Premium Paris 9e + réexpédition",
    service_type: "domiciliation",
    monthly_price: 49,
    setup_fee: 0,
    currency: "EUR",
    features: ["Adresse Paris 9e", "Scan jour J", "Réexpédition hebdomadaire", "Support prioritaire"],
    required_documents: [
      "Pièce d'identité du gérant",
      "Justificatif de domicile du gérant (< 3 mois)",
      "Statuts signés ou projet de statuts",
    ],
    url: "https://guichet.example/prestataires/opera-domiciliation",
  },
  {
    id: "bastille-standard",
    provider_id: "bastille-business",
    title: "Standard Paris 11e",
    service_type: "domiciliation",
    monthly_price: 24,
    setup_fee: 19,
    currency: "EUR",
    features: ["Adresse Paris 11e", "Scan courrier 48h", "1h de salle de réunion/mois"],
    required_documents: [
      "Pièce d'identité du gérant",
      "Justificatif de domicile du gérant (< 3 mois)",
      "Statuts signés ou projet de statuts",
    ],
    url: "https://guichet.example/prestataires/bastille-business",
  },
  {
    id: "confluence-pro",
    provider_id: "confluence-dom",
    title: "Pro Lyon Confluence",
    service_type: "domiciliation",
    monthly_price: 22,
    setup_fee: 0,
    currency: "EUR",
    features: ["Adresse Lyon 2e", "Scan courrier 24h", "Réexpédition hebdo incluse"],
    required_documents: [
      "Pièce d'identité du gérant",
      "Justificatif de domicile du gérant (< 3 mois)",
      "Statuts signés ou projet de statuts",
    ],
    url: "https://guichet.example/prestataires/confluence-dom",
  },
  {
    id: "prado-classique",
    provider_id: "prado-adresse",
    title: "Classique Marseille Prado",
    service_type: "domiciliation",
    monthly_price: 19,
    setup_fee: 15,
    currency: "EUR",
    features: ["Adresse Marseille 6e", "Scan courrier 48h"],
    required_documents: [
      "Pièce d'identité du gérant",
      "Justificatif de domicile du gérant (< 3 mois)",
      "Statuts signés ou projet de statuts",
    ],
    url: "https://guichet.example/prestataires/prado-adresse",
  },
  {
    id: "prado-premium",
    provider_id: "prado-adresse",
    title: "Premium Marseille + accueil téléphonique",
    service_type: "domiciliation",
    monthly_price: 59,
    setup_fee: 0,
    currency: "EUR",
    features: ["Adresse Marseille 6e", "Scan jour J", "Accueil téléphonique dédié", "Réexpédition hebdo"],
    required_documents: [
      "Pièce d'identité du gérant",
      "Justificatif de domicile du gérant (< 3 mois)",
      "Statuts signés ou projet de statuts",
    ],
    url: "https://guichet.example/prestataires/prado-adresse",
  },
];
