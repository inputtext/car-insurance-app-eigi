import type { AddOn, VehicleDetails } from "../types/quote";
import { providerName, type QuoteResult } from "../lib/quoteService";
import type { ProviderId } from "../providers/mockProviders";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
const ADDON_LABELS: Record<AddOn, string> = {
  "zero-depreciation": "Zero depreciation",
  "roadside-assistance": "Roadside assistance",
  "engine-protection": "Engine protection",
  "return-to-invoice": "Return to invoice",
};
const ALL_ADDONS = Object.keys(ADDON_LABELS) as AddOn[];

interface Props {
  results: QuoteResult[];
  vehicle: VehicleDetails;
  simulateFailure: boolean;
  onToggleFailure: (value: boolean) => void;
  onRetry: (id: ProviderId) => void;
  onGetQuotes: () => void;
  hasQuoted: boolean;
}

export function CompareQuotes({ results, vehicle, simulateFailure, onToggleFailure, onRetry, onGetQuotes, hasQuoted }: Props) {
  const quotes = results.filter((r) => r.status === "success").map((r) => (r as Extract<QuoteResult, { status: "success" }>).quote);
  const cheapest = quotes.length ? Math.min(...quotes.map((q) => q.premium)) : 0;
  const maxIdv = quotes.length ? Math.max(...quotes.map((q) => q.idv)) : 0;

  return (
    <div className="compare-live">
      <div className="compare-controls">
        <button type="button" className="compare-get" onClick={onGetQuotes}>
          {hasQuoted ? "Refresh quotes" : "Get simulated quotes"}
        </button>
        <label className="failure-switch">
          <input type="checkbox" checked={simulateFailure} onChange={(e) => onToggleFailure(e.target.checked)} />
          Simulate provider failure (demo)
        </label>
      </div>

      {!hasQuoted && <p className="compare-tab-note">Save your car details above, then get quotes — all 3 simulated providers are asked together.</p>}

      <div className="quote-grid">
        {results.map((result) => (
          <article
            key={result.providerId}
            className={`quote-card${result.providerId === "aegis" ? " border-glow recommended" : ""}`}
          >
            <div className="quote-card-head">
              <strong>{providerName(result.providerId)}</strong>
              <span className="simulated-tag">Simulated</span>
              {result.providerId === "aegis" && <span className="recommended-tag">Recommended</span>}
            </div>
            {result.status === "loading" && <p className="quote-loading"><span className="viewer-spinner" /> Asking provider…</p>}
            {result.status === "failed" && (
              <div className="quote-failed">
                <p>⚠ {result.error}. Other quotes stay visible.</p>
                <button type="button" onClick={() => onRetry(result.providerId)}>Retry {providerName(result.providerId)}</button>
              </div>
            )}
            {result.status === "success" && (
              <>
                <div className="quote-premium">{inr(result.quote.premium)}<small> / year</small></div>
                {result.quote.premium === cheapest && quotes.length > 1 && <span className="cheapest-tag">Cheapest — check cover below</span>}
                <dl className="quote-rows">
                  <div className={result.quote.idv < maxIdv ? "diff-warn" : ""}>
                    <dt>IDV</dt><dd>{result.quote.idv ? inr(result.quote.idv) : "N/A (third-party)"}{result.quote.idv < maxIdv ? ` ⚠ ${inr(maxIdv - result.quote.idv)} less` : ""}</dd>
                  </div>
                  <div className={result.quote.deductible > 1000 ? "diff-warn" : ""}>
                    <dt>Deductible</dt><dd>{inr(result.quote.deductible)}{result.quote.deductible > 1000 ? " ⚠ you pay first" : ""}</dd>
                  </div>
                  <div><dt>Cover</dt><dd>{result.quote.cover.summary}</dd></div>
                  <div><dt>Term</dt><dd>{result.quote.policyTerm.durationMonths} months · {result.quote.policyTerm.startDate} → {result.quote.policyTerm.endDate}</dd></div>
                </dl>
                <ul className="quote-addons">
                  {ALL_ADDONS.map((addon) => {
                    const wanted = vehicle.addOns.includes(addon);
                    const included = result.quote.addOns.includes(addon);
                    return (
                      <li key={addon} className={wanted && !included ? "addon-missing" : ""}>
                        {included ? "✓" : wanted ? "✗ not offered" : "—"} {ADDON_LABELS[addon]}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
