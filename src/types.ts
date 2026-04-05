export interface ContractMeta {
  title: string;
  contract_type: string;
  review_position: string;
  parties: string[];
  amount: string;
  term: string;
  governing_law: string;
  dispute_resolution: string;
}

export interface Summary {
  basic_info: string[];
  core_points: string[];
  key_obligations: string[];
  important_terms: string[];
  top_risks_overview: string[];
}

export interface Issue {
  issue_type: string;
  risk_level: "高" | "中" | "低";
  description: string;
  suggestion: string;
}

export interface PartyReview {
  issues: Issue[];
}

export interface RiskCardData {
  id: string;
  title: string;
  risk_level: "高" | "中" | "低";
  risk_type: string;
  clause_title: string;
  original_text: string;
  reason: string;
  suggestion: string;
  revised_text: string;
  location_hint: string;
}

export interface ReviewData {
  contract_meta: ContractMeta;
  summary: Summary;
  party_review: PartyReview;
  risk_cards: RiskCardData[];
  full_text: string; // The full contract text for display
}
