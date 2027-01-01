import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import barba from "@barba/core";
import { Car, Moon, Sun } from "lucide-react";
import * as Tabs from "@radix-ui/react-tabs";
import * as Switch from "@radix-ui/react-switch";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
import { LandingHero } from "./components/LandingHero";
import { VehicleForm } from "./components/VehicleForm";
import { VehiclePreview } from "./components/VehiclePreview";
import { CompareQuotes } from "./components/CompareQuotes";
import { fetchAllQuotes, retryProvider, type QuoteResult } from "./lib/quoteService";
import { PROVIDER_IDS, type ProviderId } from "./providers/mockProviders";
import { vehicleSchema } from "./lib/vehicleSchema";
import { DEFAULT_VEHICLE_DETAILS, type VehicleDetails } from "./types/quote";
import { CAR_MODELS, type CarModelOption } from "./data/carModels";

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
  const [quoteResults, setQuoteResults] = useState<QuoteResult[]>(
    PROVIDER_IDS.map((providerId) => ({ providerId, status: "loading" as const })),
  );
  const [failureMode, setFailureMode] = useState<"none" | "one" | "all">("none");
  const [quoteError, setQuoteError] = useState("");
  const [hasQuoted, setHasQuoted] = useState(false);

  function applyResult(result: QuoteResult) {
    setQuoteResults((current) => current.map((r) => (r.providerId === result.providerId ? result : r)));
  }
  function getQuotes(values: VehicleDetails = vehicle) {
    setHasQuoted(true);
    const parsed = vehicleSchema.safeParse(values);
    if (!parsed.success) {
      setQuoteError("Fill all required fields correctly before generating quotes: " + parsed.error.issues.map((i) => i.message).join(", "));
      return;
    }
    setQuoteError("");
    fetchAllQuotes(values, failureMode, applyResult);
  }

  // Quotes follow the chosen car automatically (load + model/form change).
  useEffect(() => {
    const timer = window.setTimeout(() => getQuotes(vehicle), 450);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicle]);

  useEffect(() => {
    const onScroll = () => {
      const entry = document.getElementById("entry");
      if (entry) setActiveSection(entry.getBoundingClientRect().top < innerHeight * 0.45 ? "entry" : "coverage");
      document.querySelector(".topbar")?.classList.toggle("scrolled", scrollY > 40);
      const beam = document.querySelector<HTMLElement>(".tracing-beam span");
      if (beam) {
        const max = document.documentElement.scrollHeight - innerHeight;
        beam.style.height = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
      }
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
    getQuotes(values);
    document.getElementById("compare")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className="app-shell" data-barba="wrapper">
      {dark && <PixelMatrix />}
      <div className="tracing-beam" aria-hidden="true"><span /></div>
      <header className="topbar">
        <a className="brand" href="/" aria-label="Eigi Motor home">
          <span className="brand-symbol" aria-hidden="true"><Car size={17} /></span>
          <span>eigi motor</span>
        </a>

        <nav className="pill-nav" aria-label="Sections">
          {(["coverage", "entry", "compare"] as const).map((id) => (
            <a
              key={id}
              className={`pill-nav-item${activeSection === id ? " active" : ""}`}
              href={`#${id}`}
              aria-current={activeSection === id ? "page" : undefined}
              onClick={(e) => { e.preventDefault(); goToSection(id); }}
            >
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
        </nav>

        <div className="topbar-right">
          <Switch.Root className="theme-toggle" checked={dark} onCheckedChange={setDark} aria-label="Dark AMOLED mode">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </Switch.Root>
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
          <div className="entry-score-meter" aria-label="Coverage score based on the form">
            <div className="entry-score-head">
              <span>Coverage Score</span>
              <strong>{(vehicle.coverType === "comprehensive" ? Math.min(98, 74 + vehicle.addOns.length * 4) : 38)}</strong>
            </div>
            <div className="entry-score-track">
              <span style={{ width: `${Math.min(98, (vehicle.coverType === "comprehensive" ? Math.min(98, 74 + vehicle.addOns.length * 4) : 38))}%` }} />
            </div>
            <small>Fluctuates live on your form inputs</small>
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

      <section className="bento" id="compare" aria-label="Recommendations preview">
        <div className="bento-head">
          <span className="page-eyebrow">COMPARE · SIMULATED PROVIDERS</span>
          <h2>Recommendations</h2>
          <p>Three simulated providers, asked together. Cheaper can mean less cover — differences are highlighted.</p>
        </div>
        <Tabs.Root defaultValue="premium" className="compare-tabs">
          <Tabs.List className="compare-tabs-list" aria-label="Compare views">
            <Tabs.Trigger value="premium">Premium</Tabs.Trigger>
            <Tabs.Trigger value="cover">Cover</Tabs.Trigger>
            <Tabs.Trigger value="addons">Add-ons</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="premium"><p className="compare-tab-note">Premium view — cheapest flagged with its cover trade-offs below.</p></Tabs.Content>
          <Tabs.Content value="cover"><p className="compare-tab-note">Cover view — IDV and deductible differences are highlighted in orange.</p></Tabs.Content>
          <Tabs.Content value="addons"><p className="compare-tab-note">Add-ons view — ✗ means that provider cannot sell you that add-on.</p></Tabs.Content>
        </Tabs.Root>
        <CompareQuotes
          results={quoteResults}
          vehicle={vehicle}
          failureMode={failureMode}
          onFailureMode={setFailureMode}
          quoteError={quoteError}
          onRetry={(id: ProviderId) => retryProvider(id, vehicle, applyResult)}
          onGetQuotes={() => getQuotes()}
          hasQuoted={hasQuoted}
        />
        <div className="bento-grid">
          <article className="bento-card bento-wide border-glow">
            <span>Best value · Recommended</span>
            <strong>Cheaper ≠ better</strong>
            <p>We flag when a lower premium drops IDV, raises deductible, or removes add-ons.</p>
          </article>
          <article className="bento-card">
            <span>Providers</span>
            <strong><CountUp value={3} /> simulated</strong>
            <p>Quoted in parallel from the same car details.</p>
          </article>
          <article className="bento-card">
            <span>Your gaps</span>
            <strong><CountUp value={4 - vehicle.addOns.length} /> to review</strong>
            <p>Add-ons missing from your current selection.</p>
          </article>
          <article className="bento-card bento-wide">
            <span>Golden rule</span>
            <strong>Compare cover, not just premium</strong>
            <p>Premium, IDV, deductible and add-ons side by side — differences highlighted.</p>
          </article>
        </div>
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

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obj = { n: 0 };
    const tween = gsap.to(obj, {
      n: value, duration: 1.4, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%" },
      onUpdate: () => { el.textContent = String(Math.round(obj.n)); },
    });
    return () => { tween.kill(); };
  }, [value]);
  return <span ref={ref}>0</span>;
}
