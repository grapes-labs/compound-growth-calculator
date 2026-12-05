import { type InvestmentInputs } from '../components/InvestmentForm';

export interface Scenario {
  id: string;
  name: string;
  color: string;
  inputs: InvestmentInputs;
  /** Pre-computed at save time to avoid re-deriving in every consumer. */
  finalBalance: number;
}

/** Four perceptually-distinct colours for the dark grape background. */
export const SCENARIO_COLORS = [
  '#c4a1ff', // violet (primary)
  '#5eead4', // teal-300
  '#ffc46b', // amber (secondary)
  '#fb7185', // rose-400
] as const;

/** Runtime guard for scenarios read from localStorage or an imported file. */
export function isValidScenario(value: unknown): value is Scenario {
  if (typeof value !== 'object' || value === null) return false;
  const s = value as Record<string, unknown>;
  const inputs = s.inputs as Record<string, unknown> | undefined;
  const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
  return (
    typeof s.id === 'string' &&
    typeof s.name === 'string' &&
    isNum(s.finalBalance) &&
    typeof inputs === 'object' &&
    inputs !== null &&
    isNum(inputs.initialInvestment) &&
    isNum(inputs.monthlyContribution) &&
    isNum(inputs.annualReturnRate) &&
    isNum(inputs.horizonYears)
  );
}
