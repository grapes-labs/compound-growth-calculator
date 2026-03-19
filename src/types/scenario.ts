import { type InvestmentInputs } from '../components/InvestmentForm';

export interface Scenario {
  id: string;
  name: string;
  color: string;
  inputs: InvestmentInputs;
  /** Pre-computed at save time to avoid re-deriving in every consumer. */
  finalBalance: number;
}

/** Four perceptually-distinct colours for dark backgrounds. */
export const SCENARIO_COLORS = [
  '#2dd4bf', // teal-400
  '#a78bfa', // violet-400
  '#fbbf24', // amber-400
  '#fb7185', // rose-400
] as const;
