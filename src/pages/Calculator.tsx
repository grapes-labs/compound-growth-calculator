import { useMemo, useState } from 'react';
import { NavBar } from '../components/NavBar';
import { InvestmentForm, type InvestmentInputs } from '../components/InvestmentForm';
import { GrowthChart } from '../components/GrowthChart';
import { SummaryStats } from '../components/SummaryStats';
import { ScenarioManager } from '../components/ScenarioManager';
import { ScenarioComparisonChart } from '../components/ScenarioComparisonChart';
import { ScenarioComparisonTable } from '../components/ScenarioComparisonTable';
import { calculateYearlyBreakdown } from '../utils/compoundInterest';
import { type Scenario, SCENARIO_COLORS } from '../types/scenario';

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

const DEFAULT_INPUTS: InvestmentInputs = {
  initialInvestment: 10_000,
  monthlyContribution: 500,
  annualReturnRate: 7,
  horizonYears: 20,
};

// ---------------------------------------------------------------------------
// Calculator page
// ---------------------------------------------------------------------------

export function Calculator() {
  const [inputs, setInputs] = useState<InvestmentInputs>(DEFAULT_INPUTS);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);

  // Single-scenario breakdown for the live calculator view
  const breakdown = useMemo(
    () =>
      calculateYearlyBreakdown(
        inputs.initialInvestment,
        inputs.monthlyContribution,
        inputs.annualReturnRate / 100,
        inputs.horizonYears,
      ),
    [inputs],
  );

  function handleSaveScenario(name: string) {
    if (scenarios.length >= SCENARIO_COLORS.length) return;
    const color = SCENARIO_COLORS[scenarios.length];
    const finalRow = breakdown[breakdown.length - 1];
    const newScenario: Scenario = {
      id: crypto.randomUUID(),
      name,
      color,
      inputs: { ...inputs },
      finalBalance: finalRow?.balance ?? inputs.initialInvestment,
    };
    setScenarios((prev) => [...prev, newScenario]);
  }

  function handleDeleteScenario(id: string) {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <NavBar />

      {/* Page header */}
      <div className="px-4 py-10 sm:px-6 lg:px-8">
      <header className="mx-auto mb-8 max-w-screen-xl">
        <h1 className="text-2xl font-bold tracking-tight text-gray-100">
          Compound Growth{' '}
          <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
            Calculator
          </span>
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          See how your investments grow over time with the power of compounding.
        </p>
      </header>

      <main className="mx-auto max-w-screen-xl space-y-6">
        {/* Summary row */}
        <SummaryStats data={breakdown} />

        {/* Form column + Chart column */}
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Left column — form + scenario manager */}
          <div className="flex w-full flex-col gap-6 lg:w-1/3">
            <InvestmentForm values={inputs} onChange={setInputs} />
            <ScenarioManager
              scenarios={scenarios}
              onSave={handleSaveScenario}
              onDelete={handleDeleteScenario}
            />
          </div>

          {/* Right column — live chart */}
          <div className="w-full lg:w-2/3">
            <GrowthChart data={breakdown} />
          </div>
        </div>

        {/* Scenario comparison — visible once at least one scenario is saved */}
        {scenarios.length >= 1 && (
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-800" />
              <span className="text-xs font-medium uppercase tracking-widest text-gray-600">
                Scenario Comparison
              </span>
              <div className="h-px flex-1 bg-gray-800" />
            </div>

            <ScenarioComparisonChart scenarios={scenarios} />
            <ScenarioComparisonTable scenarios={scenarios} />
          </section>
        )}
      </main>
      </div>
    </div>
  );
}
