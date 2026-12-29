import { useEffect, useState } from "react";
import { Badge, Button, Card, Icon, TextInput, SelectInput, Tooltip } from "./ui";

const swatches = [
  { name: "Canvas", token: "--eigi-canvas" },
  { name: "Surface", token: "--eigi-surface" },
  { name: "Raised", token: "--eigi-surface-raised" },
  { name: "Muted", token: "--eigi-surface-muted" },
  { name: "Accent", token: "--eigi-accent" },
  { name: "Success", token: "--eigi-success" },
  { name: "Warning", token: "--eigi-warning" },
  { name: "Danger", token: "--eigi-danger" },
];

export default function DesignSystemShowcase() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try { return localStorage.getItem("eigi-theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });
  const [sampleText, setSampleText] = useState("Maruti Suzuki Swift VXi");
  const [sampleSelect, setSampleSelect] = useState("comprehensive");
  const [notice, setNotice] = useState("Choose a control to inspect its interaction state.");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.title = "Eigi — Design System";
    try { localStorage.setItem("eigi-theme", theme); } catch { /* Session-only theme is still usable. */ }
  }, [theme]);

  return (
    <main className="ds-page">
      <header className="ds-header">
        <a className="ds-brand" href="/" aria-label="Return to Eigi">
          <span className="ds-brand-mark">e</span><span>eigi <small>design system</small></span>
        </a>
        <div className="ds-header-actions">
          <Badge tone="info" dot>Phase 1 preview</Badge>
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Icon name={theme === "dark" ? "sun" : "moon"} size={16} />}
            onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </Button>
          <a className="ds-back-link" href="/">Back to Eigi <Icon name="arrow-up-right" size={14} /></a>
        </div>
      </header>

      <section className="ds-intro">
        <div className="ds-eyebrow"><span /> SYSTEM / 01 — FOUNDATIONS</div>
        <h1>One language.<br /><em>Every interaction.</em></h1>
        <p>Eigi’s shared visual foundation: warm surfaces, clear hierarchy, deliberate states and a consistent interaction rhythm.</p>
        <div className="ds-intro-meta">
          <span><Icon name="check" size={14} /> Semantic tokens</span>
          <span><Icon name="check" size={14} /> Accessible controls</span>
          <span><Icon name="check" size={14} /> Light and dark themes</span>
        </div>
      </section>

      <div className="ds-content">
        <section className="ds-section" id="foundations">
          <div className="ds-section-heading">
            <div><span className="ds-kicker">01 / FOUNDATIONS</span><h2>Colour system</h2></div>
            <p>Every surface and state resolves through semantic tokens.</p>
          </div>
          <div className="ds-swatch-grid">
            {swatches.map((swatch) => (
              <Card key={swatch.token} className="ds-swatch-card">
                <span className="ds-swatch" style={{ background: `var(${swatch.token})` }} />
                <strong>{swatch.name}</strong><code>{swatch.token}</code>
              </Card>
            ))}
          </div>
          <div className="ds-type-grid">
            <Card className="ds-type-card">
              <span className="ds-kicker">DISPLAY / MANROPE</span><div className="ds-type-display">Aa</div>
              <p>Expressive enough for the hero. Quiet enough for a product people trust.</p>
            </Card>
            <Card className="ds-type-card ds-type-scale">
              <span className="ds-kicker">TYPE SCALE</span>
              <p className="ds-type-3xl">Display / 44</p>
              <p className="ds-type-2xl">Heading / 28</p>
              <p className="ds-type-xl">Section / 20</p>
              <p className="ds-type-lg">Body / 16</p>
              <p className="ds-type-md">Supporting / 14</p>
              <p className="ds-type-sm">Metadata / 12</p>
            </Card>
          </div>
        </section>

        <section className="ds-section" id="components">
          <div className="ds-section-heading">
            <div><span className="ds-kicker">02 / COMPONENTS</span><h2>Controls with a common grammar</h2></div>
            <p>Consistent shape, spacing, hover, disabled and focus states.</p>
          </div>
          <Card className="ds-panel">
            <div className="ds-component-block">
              <div className="ds-component-title"><h3>Buttons</h3><span>Variants / sizes / states</span></div>
              <div className="ds-button-row">
                <Button variant="primary" leftIcon={<Icon name="shield-check" size={16} />}>Primary action</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="primary" disabled>Disabled</Button>
                <Button variant="primary" size="icon" aria-label="Download sample"><Icon name="download" /></Button>
              </div>
            </div>
            <div className="ds-component-block">
              <div className="ds-component-title"><h3>Status badges</h3><span>Meaningful states only</span></div>
              <div className="ds-badge-row">
                <Badge tone="neutral">Draft</Badge>
                <Badge tone="success" dot>Verified</Badge>
                <Badge tone="warning" dot>Needs review</Badge>
                <Badge tone="danger" dot>Unavailable</Badge>
                <Badge tone="info" dot>Information</Badge>
              </div>
            </div>
            <div className="ds-component-block">
              <div className="ds-component-title"><h3>Form controls</h3><span>Native behaviour / styled states</span></div>
              <div className="ds-form-grid">
                <label className="ds-field"><span>Vehicle model</span>
                  <TextInput value={sampleText} onChange={(event) => setSampleText(event.target.value)} placeholder="Enter a vehicle" />
                  <small>Visible label, value and focus treatment.</small>
                </label>
                <label className="ds-field"><span>Coverage preference</span>
                  <SelectInput value={sampleSelect} onChange={(event) => setSampleSelect(event.target.value)}>
                    <option value="comprehensive">Comprehensive</option>
                    <option value="third-party">Third-party only</option>
                  </SelectInput>
                  <small>Current selection: {sampleSelect === "comprehensive" ? "Comprehensive" : "Third-party only"}.</small>
                </label>
              </div>
              <div className="ds-field-state-row">
                <label className="ds-field"><span>Validation state</span>
                  <TextInput value="Not a valid registration" readOnly aria-invalid="true" />
                  <small className="ds-error">Please check this value.</small>
                </label>
                <label className="ds-field"><span>Disabled state</span>
                  <TextInput value="Locked field" disabled />
                  <small>Unavailable until a previous step is complete.</small>
                </label>
              </div>
            </div>
            <div className="ds-component-block">
              <div className="ds-component-title"><h3>Cards and surfaces</h3><span>Elevation / density</span></div>
              <div className="ds-card-grid">
                <Card className="ds-example-card">
                  <Badge tone="success" dot>Recommended</Badge>
                  <h4>Balanced protection</h4>
                  <p>A clear surface for a featured option, status and short supporting detail.</p>
                  <div className="ds-example-foot"><strong>₹ 8,420</strong><span>Simulated annual premium</span></div>
                </Card>
                <Card className="ds-example-card ds-example-card-muted">
                  <Badge tone="neutral">Alternative</Badge>
                  <h4>Essential cover</h4>
                  <p>Supporting options stay quieter without losing contrast or structure.</p>
                  <div className="ds-example-foot"><strong>₹ 6,980</strong><span>Simulated annual premium</span></div>
                </Card>
              </div>
            </div>
            <div className="ds-component-block">
              <div className="ds-component-title"><h3>Tooltips and icons</h3><span>Context without clutter</span></div>
              <div className="ds-utility-row">
                <Tooltip content="A deductible is the amount you pay towards a covered claim.">
                  <Badge tone="info"><Icon name="info" size={14} /> What is a deductible?</Badge>
                </Tooltip>
                <span className="ds-icon-sample"><Icon name="car-front" /> Vehicle</span>
                <span className="ds-icon-sample"><Icon name="chart-column" /> Analytics</span>
                <span className="ds-icon-sample"><Icon name="shield-check" /> Protection</span>
                <span className="ds-icon-sample"><Icon name="sparkles" /> Details</span>
              </div>
            </div>
          </Card>
        </section>

        <section className="ds-section" id="principles">
          <div className="ds-section-heading">
            <div><span className="ds-kicker">03 / PRINCIPLES</span><h2>Designed for trust</h2></div>
            <p>Insurance interfaces should feel calm, legible and dependable.</p>
          </div>
          <div className="ds-principle-grid">
            <Card className="ds-principle-card"><Icon name="shield-check" size={22} /><h3>Clarity before decoration</h3><p>Coverage, cost and limitations take priority over visual effects.</p></Card>
            <Card className="ds-principle-card"><Icon name="chart-column" size={22} /><h3>Data remains readable</h3><p>Charts and comparisons retain contrast in both themes.</p></Card>
            <Card className="ds-principle-card"><Icon name="sparkles" size={22} /><h3>Motion has a purpose</h3><p>Transitions guide attention and respect reduced-motion preferences.</p></Card>
          </div>
        </section>

        <section className="ds-section">
          <Card className="ds-feedback">
            <div><span className="ds-kicker">LIVE COMPONENT CHECK</span><h2>Everything is connected.</h2><p>{notice}</p></div>
            <div className="ds-feedback-actions">
              <Button variant="primary" onClick={() => setNotice("Primary action fired. Component interaction is working.")}>Test primary action <Icon name="arrow-up-right" size={14} /></Button>
              <Button variant="outline" onClick={() => { setSampleText(""); setSampleSelect("comprehensive"); setNotice("Example controls reset."); }}>Reset examples</Button>
            </div>
          </Card>
        </section>
      </div>

      <footer className="ds-footer">
        <span>EIGI / DESIGN FOUNDATION / PHASE 01</span>
        <a href="/">Return to the application <Icon name="arrow-up-right" size={14} /></a>
      </footer>
    </main>
  );
}
