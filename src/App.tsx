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
        <div className="brand-area">
          <span className="menu-mark" aria-hidden="true"><i /><i /><i /></span>
          <a className="brand" href="/" aria-label="Eigi home">
            <span className="brand-symbol">e</span>
            <span>eigi<span className="brand-period">.</span></span>
          </a>
        </div>

        <nav className="progress-nav" aria-label="Application progress">
          <div className="progress-track" />
          <div className="progress-step active" aria-current="step">
            <span className="step-circle">1</span>
            <span className="step-label">Vehicle details</span>
          </div>
          <div className="progress-step">
            <span className="step-circle">2</span>
            <span className="step-label">Cover preferences</span>
          </div>
          <div className="progress-step">
            <span className="step-circle">3</span>
            <span className="step-label">Review details</span>
          </div>
        </nav>

        <div className="topbar-right">
          <span className="demo-label"><span /> LOCAL DEMO</span>
          <span className="profile-avatar" aria-label="Demo profile">E</span>
        </div>
      </header>

      <section className="page-intro">
        <div>
          <span className="page-eyebrow">MOTOR INSURANCE <span>/</span> NEW APPLICATION</span>
          <h1>Let’s get your car covered.</h1>
          <p>Add your vehicle details and choose the cover that suits your needs.</p>
        </div>
        <div className="page-badge"><span className="badge-check">✓</span> Simulated experience</div>
      </section>

      <section className="workspace-card" aria-label="Vehicle details form">
        <div className="form-pane">
          <VehicleForm onSubmit={handleSubmit} onValuesChange={handleValuesChange} />
        </div>
        <VehiclePreview vehicle={vehicle} />
      </section>

      {readyDetails && (
        <section className="ready-panel" aria-live="polite">
          <span className="ready-icon" aria-hidden="true">✓</span>
          <div>
            <strong>Vehicle details saved</strong>
            <p>
              {readyDetails.vehicleModel} · {readyDetails.year} · {readyDetails.fuelType} · {readyDetails.city}
              <span className="ready-subline">
                {readyDetails.coverType === "comprehensive" ? "Comprehensive" : "Third-party"} cover · {readyDetails.addOns.length} add-on(s)
              </span>
            </p>
          </div>
        </section>
      )}

      <footer className="page-footer">
        <span>© 2026 Eigi · Training project</span>
        <span>Local demo only · No live insurance provider connection</span>
      </footer>
    </main>
  );
}

export default App;
