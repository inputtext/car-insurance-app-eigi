import { useState } from "react";
import { VehicleForm } from "./components/VehicleForm";
import { VehiclePreview } from "./components/VehiclePreview";
import { DEFAULT_VEHICLE_DETAILS, type VehicleDetails } from "./types/quote";

function App() {
  const [vehicle, setVehicle] = useState<VehicleDetails>(DEFAULT_VEHICLE_DETAILS);
  const [readyDetails, setReadyDetails] = useState<VehicleDetails | null>(null);

  function handleValuesChange(values: VehicleDetails) {
    setVehicle(values);
    setReadyDetails(null);
  }

  function handleSubmit(values: VehicleDetails) {
    setVehicle(values);
    setReadyDetails(values);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand-lockup" href="/" aria-label="Eigi home">
          <span className="brand-symbol">e</span>
          <span className="brand">eigi<span className="brand-period">.</span></span>
        </a>

        <nav className="progress-nav" aria-label="Application progress">
          <div className="progress-track" />
          <div className="progress-step active" aria-current="step">
            <span className="step-circle">01</span>
            <span className="step-label">Vehicle</span>
          </div>
          <div className="progress-step">
            <span className="step-circle">02</span>
            <span className="step-label">Cover</span>
          </div>
          <div className="progress-step">
            <span className="step-circle">03</span>
            <span className="step-label">Review</span>
          </div>
        </nav>

        <div className="topbar-right">
          <span className="demo-label"><span />DAY 01 <i /> LOCAL DEMO</span>
        </div>
      </header>

      <section className="page-intro">
        <div className="intro-copy">
          <span className="page-eyebrow"><span className="eyebrow-line" /> MOTOR INSURANCE <span className="eyebrow-slash">/</span> APPLICATION 01</span>
          <h1>Your car.<br /><span>Your kind of cover.</span></h1>
          <p>Start with the details that matter. Shape your vehicle profile and choose the protection you need.</p>
        </div>
        <aside className="intro-aside" aria-label="Application information">
          <span className="intro-aside-index">01 <span>—</span> 03</span>
          <span className="intro-aside-label">A CLEARER START</span>
          <p>This local demo collects your vehicle and coverage preferences. No live insurer is connected.</p>
        </aside>
      </section>

      <section className="workspace-card" aria-label="Vehicle and coverage details">
        <div className="form-pane">
          <VehicleForm onSubmit={handleSubmit} onValuesChange={handleValuesChange} />
        </div>
        <VehiclePreview vehicle={vehicle} />
      </section>

      {readyDetails && (
        <section className="ready-panel" aria-live="polite">
          <span className="ready-icon" aria-hidden="true">✓</span>
          <div className="ready-copy">
            <strong>Vehicle details validated</strong>
            <p>
              {readyDetails.vehicleModel} <span className="ready-separator">/</span> {readyDetails.year} <span className="ready-separator">/</span> {readyDetails.fuelType} <span className="ready-separator">/</span> {readyDetails.city}
              <span className="ready-subline">
                {readyDetails.coverType === "comprehensive" ? "Comprehensive" : "Third-party"} cover · {readyDetails.addOns.length} add-on(s) selected. This profile is stored in the current session only.
              </span>
            </p>
          </div>
        </section>
      )}

      <footer className="page-footer">
        <span className="footer-brand">EIGI<span>.</span> MOTOR</span>
        <span>Day 01 · Vehicle setup</span>
        <span>Simulated environment · No live insurance provider connection</span>
      </footer>
    </main>
  );
}

export default App;
