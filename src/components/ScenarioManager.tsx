import { useState } from 'react';
import { type Scenario, SCENARIO_COLORS } from '../types/scenario';
import { formatCurrency } from '../utils/format';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ScenarioManagerProps {
  scenarios: Scenario[];
  onSave: (name: string) => void;
  onDelete: (id: string) => void;
}

// ---------------------------------------------------------------------------
// ScenarioItem sub-component
// ---------------------------------------------------------------------------

interface ScenarioItemProps {
  scenario: Scenario;
  onDelete: (id: string) => void;
}

function ScenarioItem({ scenario, onDelete }: ScenarioItemProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-800 bg-gray-800/50 px-3 py-2.5">
      {/* Color swatch */}
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: scenario.color }}
      />

      {/* Name + balance */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-100">{scenario.name}</p>
        <p className="tabular-nums text-xs text-gray-500">
          {formatCurrency(scenario.finalBalance)}
        </p>
      </div>

      {/* Delete */}
      <button
        onClick={() => onDelete(scenario.id)}
        aria-label={`Remove ${scenario.name}`}
        className="shrink-0 rounded-md p-1 text-gray-600 transition-colors hover:bg-gray-700 hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M2 2l10 10M12 2L2 12" />
        </svg>
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ScenarioManager
// ---------------------------------------------------------------------------

export function ScenarioManager({ scenarios, onSave, onDelete }: ScenarioManagerProps) {
  const [name, setName] = useState(`Scenario ${scenarios.length + 1}`);

  const atLimit = scenarios.length >= SCENARIO_COLORS.length;
  const canSave = name.trim().length > 0 && !atLimit;

  function handleSave() {
    if (!canSave) return;
    onSave(name.trim());
    setName(`Scenario ${scenarios.length + 2}`);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleSave();
  }

  return (
    <div className="rounded-2xl border border-gray-800 bg-gray-900 p-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-100">Scenarios</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Compare up to {SCENARIO_COLORS.length} configurations
          </p>
        </div>
        {/* Slot indicators */}
        <div className="flex gap-1.5">
          {Array.from({ length: SCENARIO_COLORS.length }).map((_, i) => (
            <span
              key={i}
              className={
                i < scenarios.length
                  ? 'h-2 w-2 rounded-full'
                  : 'h-2 w-2 rounded-full border border-gray-700'
              }
              style={{
                backgroundColor:
                  i < scenarios.length ? SCENARIO_COLORS[i] : undefined,
              }}
            />
          ))}
        </div>
      </div>

      {/* Saved scenarios */}
      {scenarios.length > 0 && (
        <div className="mb-4 flex flex-col gap-2">
          {scenarios.map((s) => (
            <ScenarioItem key={s.id} scenario={s} onDelete={onDelete} />
          ))}
        </div>
      )}

      {/* Save form */}
      {!atLimit ? (
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Scenario name…"
            maxLength={32}
            className="
              min-w-0 flex-1 rounded-lg border border-gray-700 bg-gray-800
              px-3 py-2 text-sm text-gray-100 placeholder-gray-600
              focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/40
            "
          />
          <button
            onClick={handleSave}
            disabled={!canSave}
            className="
              shrink-0 rounded-lg bg-teal-500 px-3 py-2 text-sm font-medium
              text-gray-950 transition-colors hover:bg-teal-400
              disabled:cursor-not-allowed disabled:opacity-40
              focus:outline-none focus:ring-2 focus:ring-teal-500
            "
          >
            Save
          </button>
        </div>
      ) : (
        <p className="rounded-lg border border-gray-800 bg-gray-800/50 px-3 py-2 text-center text-xs text-gray-500">
          Delete a scenario to save a new one
        </p>
      )}
    </div>
  );
}
