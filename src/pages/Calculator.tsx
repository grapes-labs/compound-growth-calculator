import { useMemo, useState } from 'react';
import { NavBar } from '../components/NavBar';
import { Footer } from '../components/Footer';
import { InvestmentForm, type InvestmentInputs } from '../components/InvestmentForm';
import { GrowthChart } from '../components/GrowthChart';
import { SummaryStats } from '../components/SummaryStats';
import { ScenarioManager } from '../components/ScenarioManager';
import { ScenarioComparisonChart } from '../components/ScenarioComparisonChart';
import { ScenarioComparisonTable } from '../components/ScenarioComparisonTable';
import { calculateYearlyBreakdown } from '../utils/compoundInterest';
import { toEur } from '../utils/exchangeRates';
import { type Scenario, SCENARIO_COLORS } from '../types/scenario';
import { exportScenariosToFile, importScenariosFromFile } from '../hooks/useScenarioFile';
import { useCurrency } from '../contexts/CurrencyContext';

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
  const [fileError, setFileError] = useState<string | null>(null);
  const { currency } = useCurrency();

  // Convert display-currency inputs to EUR before calculating
  const breakdown = useMemo(
    () =>
      calculateYearlyBreakdown(
        toEur(inputs.initialInvestment, currency),
        toEur(inputs.monthlyContribution, currency),
        inputs.annualReturnRate / 100,
        inputs.horizonYears,
      ),
    [inputs, currency],
  );

  function handleSaveScenario(name: string) {
    if (scenarios.length >= SCENARIO_COLORS.length) return;
    const color = SCENARIO_COLORS[scenarios.length];
    const finalRow = breakdown[breakdown.length - 1];
    // Store EUR-based inputs in scenario for consistent cross-currency comparison
    const eurInputs: InvestmentInputs = {
      ...inputs,
      initialInvestment: toEur(inputs.initialInvestment, currency),
      monthlyContribution: toEur(inputs.monthlyContribution, currency),
    };
    const newScenario: Scenario = {
      id: crypto.randomUUID(),
      name,
      color,
      inputs: eurInputs,
      finalBalance: finalRow?.balance ?? eurInputs.initialInvestment,
    };
    setScenarios((prev) => [...prev, newScenario]);
  }

  function handleDeleteScenario(id: string) {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  }

  async function handleExport() {
    setFileError(null);
    try {
      await exportScenariosToFile(scenarios);
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setFileError(err.message);
      }
    }
  }

  async function handleImport() {
    setFileError(null);
    try {
      const imported = await importScenariosFromFile();
      if (imported) {
        const recolored: Scenario[] = imported
          .slice(0, SCENARIO_COLORS.length)
          .map((s, i) => ({ ...s, color: SCENARIO_COLORS[i] }));
        setScenarios(recolored);
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setFileError(err.message);
      }
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <NavBar />

      <div className="px-4 py-10 sm:px-6 lg:px-8">
        <header className="mx-auto mb-8 max-w-screen-xl">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            Compound Growth{' '}
            <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
              Calculator
            </span>
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            See how your investments grow over time with the power of compounding.
          </p>
        </header>

        <main className="mx-auto max-w-screen-xl space-y-6">
          {/* Summary row */}
          <SummaryStats data={breakdown} />

          {/* Form column + Chart column */}
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="flex w-full flex-col gap-6 lg:w-1/3">
              <InvestmentForm values={inputs} onChange={setInputs} />
              <ScenarioManager
                scenarios={scenarios}
                onSave={handleSaveScenario}
                onDelete={handleDeleteScenario}
                onExport={handleExport}
                onImport={handleImport}
                fileError={fileError}
              />
            </div>

            <div className="w-full lg:w-2/3">
              <GrowthChart data={breakdown} />
            </div>
          </div>

          {/* Scenario comparison */}
          {scenarios.length >= 1 && (
            <section className="space-y-6" aria-label="Scenario Comparison">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
                <span className="text-xs font-medium uppercase tracking-widest text-gray-400 dark:text-gray-600">
                  Scenario Comparison
                </span>
                <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
              </div>

              <ScenarioComparisonChart scenarios={scenarios} />
              <ScenarioComparisonTable scenarios={scenarios} />
            </section>
          )}

          {/* Exchange rate disclaimer */}
          {currency !== 'EUR' && (
            <p className="text-center text-xs text-gray-500 dark:text-gray-400">
              Exchange rates are approximate and for illustrative purposes only.
            </p>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}
