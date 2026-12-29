import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
import { LandingHero } from "./components/LandingHero";
import { VehicleForm } from "./components/VehicleForm";
import { VehiclePreview } from "./components/VehiclePreview";
import { DEFAULT_VEHICLE_DETAILS, type VehicleDetails } from "./types/quote";
import { CAR_MODELS, type CarModelOption } from "./data/carModels";

function App() {
  const [vehicle, setVehicle] = useState<VehicleDetails>(DEFAULT_VEHICLE_DETAILS);
  const [readyDetails, setReadyDetails] = useState<VehicleDetails | null>(null);
  const [selectedModel, setSelectedModel] = useState<CarModelOption>(CAR_MODELS[0]);
  const entryRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".entry-intro, .workspace-card",
        { autoAlpha: 0, y: 30 },
        {
          autoAlpha: 1, y: 0, duration: 0.95, force3D: true,
          ease: "power3.out", stagger: 0.16,
          scrollTrigger: { trigger: ".entry", start: "top 82%", once: true },
        },
      );
    }, entryRef);
    return () => { ctx.revert(); gsap.ticker.remove(raf); lenis.destroy(); };
  }, []);

  function handleValuesChange(values: VehicleDetails) {
    setVehicle(values);
    setReadyDetails(null);
  }

  function handleSelectModel(model: CarModelOption) {
    setSelectedModel(model);
    setReadyDetails(null);
    setVehicle((current) => ({
      ...current,
      vehicleModel: model.vehicleModel,
      year: model.year ?? current.year,
      fuelType: model.fuelType,
    }));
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

      <section className="entry" id="entry" aria-label="Vehicle entry" ref={entryRef}>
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
            <VehicleForm key={selectedModel.id} initialValues={vehicle} onSubmit={handleSubmit} onValuesChange={handleValuesChange} />
          </div>
          <VehiclePreview vehicle={vehicle} selectedModel={selectedModel} onSelectModel={handleSelectModel} />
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
