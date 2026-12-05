import { useEffect, useMemo, useState } from 'react';
import { NavBar } from '../components/NavBar';
import { Footer } from '../components/Footer';
import { InvestmentForm, type InvestmentInputs } from '../components/InvestmentForm';
import { GrowthChart } from '../components/GrowthChart';
import { SummaryStats } from '../components/SummaryStats';
import { WealthMilestone } from '../components/WealthMilestone';
import { ScenarioManager } from '../components/ScenarioManager';
import { ScenarioComparisonChart } from '../components/ScenarioComparisonChart';
import { ScenarioComparisonTable } from '../components/ScenarioComparisonTable';
import { calculateYearlyBreakdown } from '../utils/compoundInterest';
import { type Scenario, SCENARIO_COLORS, isValidScenario } from '../types/scenario';
import { exportScenariosToFile, importScenariosFromFile } from '../hooks/useScenarioFile';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Assumptions } from '../components/Assumptions';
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

const SCENARIOS_STORAGE_KEY = 'scenarios';

/** Restores saved scenarios so they survive a page refresh. */
function loadStoredScenarios(): Scenario[] {
  try {
    const raw = localStorage.getItem(SCENARIOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidScenario)
      .slice(0, SCENARIO_COLORS.length)
      .map((s, i) => ({ ...s, color: SCENARIO_COLORS[i] }));
  } catch {
    return [];
  }
}

export function Calculator() {
  // Monetary inputs are stored in EUR; the form converts to the display currency.
  const [inputs, setInputs] = useState<InvestmentInputs>(DEFAULT_INPUTS);
  const [scenarios, setScenarios] = useState<Scenario[]>(loadStoredScenarios);
  const [fileError, setFileError] = useState<string | null>(null);
  const { currency } = useCurrency();

  useDocumentTitle('Compound Interest Calculator — Compound Growth');

  useEffect(() => {
    localStorage.setItem(SCENARIOS_STORAGE_KEY, JSON.stringify(scenarios));
  }, [scenarios]);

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
    <div className="min-h-screen bg-background text-on-surface">
      <NavBar />

      <div className="px-4 py-10 sm:px-6 lg:px-8">
        <main id="main-content" tabIndex={-1} className="mx-auto max-w-screen-xl space-y-6 outline-none">
          <header className="mb-8">
            <h1 className="font-headline text-2xl font-bold tracking-tight text-on-surface">
              Compound{' '}
              <span className="text-primary">Growth</span>
            </h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              See how your investments grow over time with the power of compounding.
            </p>
          </header>

          {/* Summary row */}
          <SummaryStats data={breakdown} />

          {/* Wealth milestone */}
          <WealthMilestone data={breakdown} />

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
                <div className="h-px flex-1 bg-outline-variant/40" />
                <span className="text-xs font-medium uppercase tracking-widest text-on-surface-variant/80">
                  Scenario Comparison
                </span>
                <div className="h-px flex-1 bg-outline-variant/40" />
              </div>

              <ScenarioComparisonChart scenarios={scenarios} />
              <ScenarioComparisonTable scenarios={scenarios} />
            </section>
          )}

          <Assumptions showExchangeNote={currency !== 'EUR'} />
        </main>
      </div>
      <Footer />
    </div>
  );
}
