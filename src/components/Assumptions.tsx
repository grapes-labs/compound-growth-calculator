interface AssumptionsProps {
  showExchangeNote: boolean;
}

/** Plain-language note on how the projection is calculated. */
export function Assumptions({ showExchangeNote }: AssumptionsProps) {
  return (
    <p className="mx-auto max-w-2xl text-center text-xs leading-relaxed text-on-surface-variant/80">
      Projections assume a constant return, compounded monthly, with contributions added at the
      end of each month. Figures are before taxes, fees and inflation, and are not financial advice.
      {showExchangeNote && ' Exchange rates are approximate and for illustrative purposes only.'}
    </p>
  );
}
