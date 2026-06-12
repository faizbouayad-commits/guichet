export type Provider = {
  id: string;
  name: string;
  city: string;
  address: string;
  agrement: string; // n° agrément préfectoral de domiciliation (vérifié)
  siren: string;
  rating: number;
  delivery_days: number; // délai contractuel de mise en place
  verified: boolean;
  description: string;
};

export type Offer = {
  id: string;
  provider_id: string;
  title: string;
  service_type: "domiciliation";
  monthly_price: number; // EUR TTC
  setup_fee: number;
  currency: string;
  features: string[]; // scan courrier, réexpédition, salle de réunion...
  required_documents: string[];
  url: string;
};

export type Dossier = {
  id: string;
  offer_id: string;
  provider_id: string;
  provider_name: string;
  offer_title: string;
  monthly_price: number;
  setup_fee: number;
  currency: string;
  company_name: string;
  customer_email: string;
  status: "pending_payment" | "awaiting_documents" | "in_review" | "delivered" | "refunded";
  agent_name?: string;
  documents_received: string[];
  created_at: string;
};

export type AgentEvent = {
  id: string;
  tool: string;
  args: Record<string, unknown>;
  result_summary: string;
  agent_name?: string;
  created_at: string;
};

export type NetworkInfo = {
  name: string;
  description: string;
  guarantees: string[];
  commission_note: string;
};
