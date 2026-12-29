import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import barba from "@barba/core";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
import { LandingHero } from "./components/LandingHero";
import { VehicleForm } from "./components/VehicleForm";
import { VehiclePreview } from "./components/VehiclePreview";
import { DEFAULT_VEHICLE_DETAILS, type VehicleDetails } from "./types/quote";
import { CAR_MODELS, type CarModelOption } from "./data/carModels";
import { Badge, Button, Card, Icon, Tooltip } from "./components/ui";

function App() {
  const [vehicle, setVehicle] = useState<VehicleDetails>(DEFAULT_VEHICLE_DETAILS);
  const [readyDetails, setReadyDetails] = useState<VehicleDetails | null>(null);
  const [selectedModel, setSelectedModel] = useState<CarModelOption>(CAR_MODELS[0]);
  const entryRef = useRef<HTMLElement>(null);
  const [activeSection, setActiveSection] = useState("coverage");
  const [dark, setDark] = useState(() => localStorage.getItem("eigi-theme") === "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("eigi-theme", dark ? "dark" : "light");
  }, [dark]);
  const transitioningRef = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      const entry = document.getElementById("entry");
      if (entry) setActiveSection(entry.getBoundingClientRect().top < innerHeight * 0.45 ? "entry" : "coverage");
      document.querySelector(".topbar")?.classList.toggle("scrolled", scrollY > 40);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => removeEventListener("scroll", onScroll);
  }, []);

  function goToSection(id: string) {
    if (transitioningRef.current) return;
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSection(id);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.scrollIntoView();
      return;
    }
    transitioningRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => { transitioningRef.current = false; },
    });
    tl.set(".page-transition", { display: "flex" })
      .fromTo(".page-transition-panel",
        { scaleY: 0 },
        { scaleY: 1, duration: 0.45, ease: "power3.inOut", stagger: 0.06, transformOrigin: "bottom" })
      .fromTo(".page-transition-label",
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, "-=0.15")
      .add(() => target.scrollIntoView({ behavior: "instant" as ScrollBehavior }))
      .to(".page-transition-label", { autoAlpha: 0, y: -12, duration: 0.25, ease: "power2.in" }, "+=0.12")
      .to(".page-transition-panel",
        { scaleY: 0, duration: 0.5, ease: "power3.inOut", stagger: 0.06, transformOrigin: "top" }, "-=0.05")
      .set(".page-transition", { display: "none" });
  }

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    barba.init({ preventRunning: true, transitions: [{ name: "section-wipe" }] });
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

      const previewParts = gsap.utils.toArray<HTMLElement>(
        ".preview-heading, .model-selector, .vehicle-name, .preview-spec, .preview-note",
      );
      gsap.fromTo(
        previewParts,
        { autoAlpha: 0, y: 18 },
        {
          autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.075,
          scrollTrigger: { trigger: ".vehicle-preview", start: "top 78%", once: true },
        },
      );
    }, entryRef);

    const footerCtx = gsap.context(() => {
      gsap.fromTo(
        ".page-footer > *",
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.07,
          scrollTrigger: { trigger: ".page-footer", start: "top 92%", once: true },
        },
      );
    }, document.body);

    return () => {
      ctx.revert();
      footerCtx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  useLayoutEffect(() => {
    if (!readyDetails) return;
    const panel = document.querySelector<HTMLElement>(".ready-panel");
    if (!panel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      panel,
      { autoAlpha: 0, y: 16, scale: 0.985 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.62, ease: "back.out(1.45)", clearProps: "transform" },
    );
    return () => { tween.kill(); };
  }, [readyDetails]);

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
    <main className="app-shell" data-barba="wrapper">
      {dark && <PixelMatrix />}
      <header className="topbar">
        <a className="brand" href="/" aria-label="Eigi Motor home">
          <span className="brand-symbol" aria-hidden="true">◉</span>
          <span>eigi motor</span>
        </a>

        <nav className="pill-nav" aria-label="Sections">
          {(["coverage", "entry"] as const).map((id) => (
            <a
              key={id}
              className={`pill-nav-item${activeSection === id ? " active" : ""}`}
              href={`#${id === "compare" ? "entry" : id}`}
              aria-current={activeSection === id ? "page" : undefined}
              onClick={(e) => { e.preventDefault(); goToSection(id === "compare" ? "entry" : id); }}
            >
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
        </nav>

        <div className="topbar-right">
          <Tooltip content="Training environment — all quote and provider data is simulated.">
            <Badge tone="success" dot className="demo-label">Simulated</Badge>
          </Tooltip>
          <Button type="button" variant="ghost" size="icon" className="theme-toggle" aria-label={dark ? "Switch to light mode" : "Switch to dark AMOLED mode"} aria-pressed={dark} onClick={() => setDark(!dark)}>
            <Icon name={dark ? "sun" : "moon"} size={18} />
          </Button>
          <span className="profile-avatar" aria-label="Demo profile">E</span>
        </div>
      </header>

      <div id="coverage" data-barba="container" data-barba-namespace="coverage">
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
          <Badge tone="neutral" className="page-badge"><span className="badge-check">✓</span> Simulated experience</Badge>
        </div>

        <Card as="section" className="workspace-card" aria-label="Vehicle details form">
          <div className="form-pane">
            <VehicleForm key={selectedModel.id} initialValues={vehicle} onSubmit={handleSubmit} onValuesChange={handleValuesChange} />
          </div>
          <VehiclePreview vehicle={vehicle} selectedModel={selectedModel} onSelectModel={handleSelectModel} />
        </Card>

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
        <a href="/design-system">Design system</a>
      </footer>
      <div className="page-transition" aria-hidden="true">
        <span className="page-transition-panel" />
        <span className="page-transition-panel" />
        <span className="page-transition-panel" />
        <span className="page-transition-label">eigi motor</span>
      </div>
    </main>
  );
}

export default App;

function PixelMatrix() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const cell = 26;
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    resize();
    addEventListener("resize", resize);
    const draw = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let x = cell / 2; x < canvas.width; x += cell) {
        for (let y = cell / 2; y < canvas.height; y += cell) {
          const wave = Math.sin(x * 0.012 + y * 0.009 + t * 0.00045);
          const a = 0.05 + Math.max(0, wave) * 0.22;
          ctx.fillStyle = wave > 0.72 ? `rgba(246,162,75,${a + 0.25})` : `rgba(220,214,255,${a})`;
          const size = wave > 0.72 ? 3 : 2;
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="pixel-matrix" aria-hidden="true" />;
}
