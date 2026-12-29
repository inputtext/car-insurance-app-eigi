import { useEffect, useRef, useState } from "react";
import { LandingHero } from "./components/LandingHero";
import { VehicleForm } from "./components/VehicleForm";
import { VehiclePreview } from "./components/VehiclePreview";
import { DEFAULT_VEHICLE_DETAILS, type VehicleDetails } from "./types/quote";

function App() {
  const [vehicle, setVehicle] = useState<VehicleDetails>(DEFAULT_VEHICLE_DETAILS);
  const [readyDetails, setReadyDetails] = useState<VehicleDetails | null>(null);
  const entryRef = useRef<HTMLElement>(null);
  const [entryInView, setEntryInView] = useState(false);

  useEffect(() => {
    const node = entryRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setEntryInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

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
        <a className="brand" href="/" aria-label="Eigi Motor home">
          <span className="brand-symbol" aria-hidden="true">◉</span>
          <span>eigi motor</span>
        </a>

        <nav className="pill-nav" aria-label="Sections">
          <a className="pill-nav-item active" href="#coverage" aria-current="page">Coverage</a>
          <a className="pill-nav-item" href="#entry">Entry</a>
          <a className="pill-nav-item" href="#entry">Compare</a>
        </nav>

        <div className="topbar-right">
          <span className="demo-label"><span /> Simulated</span>
          <span className="profile-avatar" aria-label="Demo profile">E</span>
        </div>
      </header>

      <div id="coverage">
        <LandingHero vehicle={vehicle} />
      </div>

      <section className={`entry${entryInView ? " in-view" : ""}`} id="entry" aria-label="Vehicle entry" ref={entryRef}>
        <div className="entry-intro">
          <div>
            <span className="page-eyebrow">STEP 01 / VEHICLE ENTRY</span>
            <h2>Your car, in 3D.</h2>
            <p>
              Enter the details once. The same car is used for every simulated
              quote, so a lower premium can never hide behind different inputs.
            </p>
          </div>
          <div className="page-badge"><span className="badge-check">✓</span> Simulated experience</div>
        </div>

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
      </section>

      <footer className="page-footer">
        <span>© 2026 Eigi · Training project</span>
        <span>
          3D model:{" "}
          <a
            href="https://sketchfab.com/3d-models/suzuki-swift-218c3c0c6afd4d0eb343bd50d8868fd0"
            target="_blank"
            rel="noreferrer"
          >
            Suzuki Swift by Casacade Models
          </a>{" "}
          · CC BY 4.0
        </span>
        <span>Local demo only · All quotes Simulated</span>
      </footer>
    </main>
  );
}

export default App;
