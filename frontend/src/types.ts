export interface ValidationResult {
  market: string;
  competitor: string;
  swot: string;
  score: number;
  verdict: string;
}

export interface StartupIdea {
  idea: string;
  industry: string;
  target: string;
}

export interface FinancialResult {
  estimated_revenue: number[];
  estimated_cost: number[];
  profit: number[];
  break_even_month: number;
  summary: string;
}

export interface ImprovementResult {
  improved_idea: string;
  suggestions: string[];
}
