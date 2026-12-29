import { useState } from "react";
import { VehicleForm } from "./components/VehicleForm";
import type { VehicleDetails } from "./types/quote";

function App() {
  const [readyDetails, setReadyDetails] = useState<VehicleDetails | null>(null);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Eigi home">
          <span className="brand-mark">e</span>
          <span>eigi<span className="brand-dot">.</span></span>
        </a>
        <div className="topbar-meta">
          <span className="environment-dot" />
          Local demo
          <span className="topbar-divider" />
          TEAM 03 / MOTOR
        </div>
      </header>

      <section className="hero">
        <div className="hero-kicker"><span /> MOTOR INSURANCE / QUOTE WORKSPACE</div>
        <h1>One car. <em>Three quotes.</em><br />A clearer way to compare.</h1>
        <p className="hero-description">
          Enter your vehicle details once. The same information will be used to compare
          simulated insurance quotes, so you can look beyond the premium.
        </p>
        <div className="hero-meta">
          <span><span className="meta-check">✓</span> No provider connection required</span>
          <span><span className="meta-check">✓</span> Consistent vehicle details</span>
          <span><span className="meta-check">✓</span> Simulated data only</span>
        </div>
      </section>

      <section className="workspace">
        <div className="workspace-heading">
          <div>
            <span className="eyebrow">GET STARTED</span>
            <h2>Configure your vehicle</h2>
          </div>
          <span className="step-count">STEP 01 <span>/ 04</span></span>
        </div>

        <div className="form-panel">
          <VehicleForm onSubmit={setReadyDetails} />
        </div>

        {readyDetails && (
          <section className="ready-panel" aria-live="polite">
            <div className="ready-icon">✓</div>
            <div>
              <span className="eyebrow">DAY 1 COMPLETE</span>
              <h3>Vehicle details validated</h3>
              <p>
                {readyDetails.vehicleModel} · {readyDetails.year} · {readyDetails.fuelType} · {readyDetails.city}
                <br />
                {readyDetails.coverType === "comprehensive" ? "Comprehensive" : "Third-party"} cover · {readyDetails.addOns.length} add-on(s)
              </p>
              <small>Quote requests and provider comparisons are intentionally reserved for Day 2 and Day 3.</small>
            </div>
          </section>
        )}
      </section>

      <footer className="page-footer">
        <span>© 2026 Eigi · Training project</span>
        <span>All future provider quotes will be marked SIMULATED</span>
      </footer>
    </main>
  );
}

export default App;
