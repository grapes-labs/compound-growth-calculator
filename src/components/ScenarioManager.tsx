import { useState } from 'react';
import { type Scenario, SCENARIO_COLORS } from '../types/scenario';
import { formatCurrency } from '../utils/formatCurrency';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ScenarioManagerProps {
  scenarios: Scenario[];
  onSave: (name: string) => void;
  onDelete: (id: string) => void;
  onExport: () => void;
  onImport: () => void;
  fileError: string | null;
}

function nextDefaultName(scenarios: Scenario[]): string {
  const taken = new Set(scenarios.map((s) => s.name));
  let n = 1;
  while (taken.has(`Scenario ${n}`)) n += 1;
  return `Scenario ${n}`;
}

// ---------------------------------------------------------------------------
// ScenarioItem sub-component
// ---------------------------------------------------------------------------

interface ScenarioItemProps {
  scenario: Scenario;
  currency: string;
  onDelete: (id: string) => void;
}

function ScenarioItem({ scenario, currency, onDelete }: ScenarioItemProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-outline-variant/30 bg-surface-container-high px-3 py-2.5">
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: scenario.color }}
      />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-on-surface">{scenario.name}</p>
        <p className="tabular-nums text-xs text-on-surface-variant">
          {formatCurrency(scenario.finalBalance, currency)}
        </p>
      </div>

      <button
        onClick={() => onDelete(scenario.id)}
        aria-label={`Remove ${scenario.name}`}
        title={`Remove ${scenario.name}`}
        className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-error/10 hover:text-error focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <svg
          aria-hidden="true"
          className="h-3.5 w-3.5"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M2 2l10 10M12 2L2 12" />
        </svg>
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ScenarioManager
// ---------------------------------------------------------------------------

export function ScenarioManager({
  scenarios,
  onSave,
  onDelete,
  onExport,
  onImport,
  fileError,
}: ScenarioManagerProps) {
  // null = user hasn't typed a name; suggest the next unused "Scenario N".
  const [customName, setCustomName] = useState<string | null>(null);
  const { currency } = useCurrency();

  const name = customName ?? nextDefaultName(scenarios);
  const atLimit = scenarios.length >= SCENARIO_COLORS.length;
  const canSave = name.trim().length > 0 && !atLimit;

  function handleSave() {
    if (!canSave) return;
    onSave(name.trim());
    setCustomName(null);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleSave();
  }

  return (
    <div className="rounded-xl bg-surface-container p-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-headline text-base font-semibold text-on-surface">Scenarios</h2>
          <p className="mt-0.5 text-xs text-on-surface-variant">
            Compare up to {SCENARIO_COLORS.length} configurations
          </p>
        </div>
        <div
          className="flex gap-1.5"
          aria-label={`${scenarios.length} of ${SCENARIO_COLORS.length} scenario slots used`}
        >
          {Array.from({ length: SCENARIO_COLORS.length }).map((_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={
                i < scenarios.length
                  ? 'h-2 w-2 rounded-full'
                  : 'h-2 w-2 rounded-full border border-outline-variant'
              }
              style={{ backgroundColor: i < scenarios.length ? SCENARIO_COLORS[i] : undefined }}
            />
          ))}
        </div>
      </div>

      {/* Export / Import toolbar */}
      <div className="mb-4 flex gap-2">
        <button
          onClick={onExport}
          disabled={scenarios.length === 0}
          aria-label="Export scenarios to JSON file"
          title="Save scenarios to a JSON file"
          className="
            flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-outline-variant
            bg-surface-container-high px-3 py-1.5 text-xs font-medium text-on-surface-variant
            transition-colors hover:border-primary hover:text-primary
            disabled:cursor-not-allowed disabled:opacity-40
            focus:outline-none focus:ring-1 focus:ring-primary
          "
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 2v8M5 7l3 3 3-3" />
            <path d="M2 11v2a1 1 0 001 1h10a1 1 0 001-1v-2" />
          </svg>
          Export
        </button>
        <button
          onClick={onImport}
          aria-label="Import scenarios from JSON file"
          title="Load scenarios from a JSON file"
          className="
            flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-outline-variant
            bg-surface-container-high px-3 py-1.5 text-xs font-medium text-on-surface-variant
            transition-colors hover:border-primary hover:text-primary
            focus:outline-none focus:ring-1 focus:ring-primary
          "
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 10V2M5 5l3-3 3 3" />
            <path d="M2 11v2a1 1 0 001 1h10a1 1 0 001-1v-2" />
          </svg>
          Import
        </button>
      </div>

      {/* File error */}
      {fileError && (
        <p
          role="alert"
          className="mb-3 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error"
        >
          {fileError}
        </p>
      )}

      {/* Saved scenarios */}
      {scenarios.length > 0 && (
        <div className="mb-4 flex flex-col gap-2">
          {scenarios.map((s) => (
            <ScenarioItem key={s.id} scenario={s} currency={currency} onDelete={onDelete} />
          ))}
        </div>
      )}

      {/* Save form */}
      {!atLimit ? (
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setCustomName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Scenario name…"
            aria-label="Scenario name"
            maxLength={32}
            className="
              min-w-0 flex-1 rounded-lg border border-outline-variant/40 bg-surface-container-lowest
              px-3 py-2 text-sm text-on-surface placeholder-on-surface-variant/40
              focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/40
            "
          />
          <button
            onClick={handleSave}
            disabled={!canSave}
            className="
              shrink-0 rounded-lg bg-primary px-3 py-2 text-sm font-medium
              text-on-primary transition-all hover:brightness-110
              disabled:cursor-not-allowed disabled:opacity-40
              focus:outline-none focus:ring-1 focus:ring-primary
            "
          >
            Save
          </button>
        </div>
      ) : (
        <p className="rounded-lg border border-outline-variant/30 bg-surface-container-high px-3 py-2 text-center text-xs text-on-surface-variant">
          Delete a scenario to save a new one
        </p>
      )}
    </div>
  );
}
