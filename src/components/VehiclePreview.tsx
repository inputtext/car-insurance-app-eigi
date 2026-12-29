import type { VehicleDetails } from "../types/quote";
import { Vehicle3DViewer } from "./Vehicle3DViewer";
import { useEffect } from "react";
import { CAR_MODELS, type CarModelOption } from "../data/carModels";

interface VehiclePreviewProps {
  vehicle: VehicleDetails;
  selectedModel: CarModelOption;
  onSelectModel: (model: CarModelOption) => void;
}

export function VehiclePreview({ vehicle, selectedModel, onSelectModel }: VehiclePreviewProps) {
  useEffect(() => {
    // Selected car loads first; preload others sequentially after 6s so
    // they never compete with the visible model.
    const timer = window.setTimeout(async () => {
      for (const model of CAR_MODELS) {
        if (model.id !== selectedModel.id) {
          await fetch(model.file).catch(() => undefined);
        }
      }
    }, 6000);
    return () => window.clearTimeout(timer);
    // Preload once after first paint so switching cars never blocks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const coverLabel =
    vehicle.coverType === "comprehensive" ? "Comprehensive" : "Third-party only";
  const fuelLabel = vehicle.fuelType
    ? vehicle.fuelType.charAt(0).toUpperCase() + vehicle.fuelType.slice(1)
    : "—";

  return (
    <aside className="vehicle-preview">
      <div className="preview-heading">
        <div>
          <span className="section-kicker">YOUR VEHICLE</span>
          <h2>Car details</h2>
        </div>
        <span className="preview-step">01</span>
      </div>

      <div className="car-stage car-stage-3d">
        <span className="stage-glow" />
        <Vehicle3DViewer modelUrl={selectedModel.file} />
      </div>

      <div className="model-selector-wrap">
        <button type="button" className="model-scroll-btn" aria-label="Scroll cars left"
          onClick={(e) => e.currentTarget.nextElementSibling?.scrollBy({ left: -260, behavior: "smooth" })}>‹</button>
      <div className="model-selector" role="radiogroup" aria-label="Choose a car model"
        onWheel={(e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.currentTarget.scrollLeft += e.deltaY; } }}
        onPointerDown={(e) => {
          const el = e.currentTarget;
          el.dataset.dragX = String(e.clientX);
          el.dataset.scrollX = String(el.scrollLeft);
          delete el.dataset.dragging;
        }}
        onPointerMove={(e) => {
          const el = e.currentTarget;
          if (el.dataset.dragX === undefined) return;
          const dx = e.clientX - Number(el.dataset.dragX);
          if (!el.dataset.dragging && Math.abs(dx) < 6) return;
          if (!el.dataset.dragging) {
            el.dataset.dragging = "1";
            el.setPointerCapture(e.pointerId);
          }
          el.scrollLeft = Number(el.dataset.scrollX) - dx;
        }}
        onPointerUp={(e) => {
          const el = e.currentTarget;
          const wasDragging = !!el.dataset.dragging;
          delete el.dataset.dragX;
          delete el.dataset.dragging;
          if (wasDragging) {
            el.dataset.suppressClick = "1";
            window.setTimeout(() => delete el.dataset.suppressClick, 80);
          }
        }}
        onClickCapture={(e) => {
          if (e.currentTarget.dataset.suppressClick) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {CAR_MODELS.map((model) => (
          <button
            key={model.id}
            type="button"
            role="radio"
            aria-checked={model.id === selectedModel.id}
            className={`model-chip${model.id === selectedModel.id ? " active" : ""}`}
            onClick={() => onSelectModel(model)}
          >
            <strong>{model.name}</strong>
            <small>{model.fuelType === "electric" ? "Electric" : "Petrol"}{model.year ? ` · ${model.year}` : ""}</small>
          </button>
        ))}
      </div>
        <button type="button" className="model-scroll-btn" aria-label="Scroll cars right"
          onClick={(e) => e.currentTarget.previousElementSibling?.scrollBy({ left: 260, behavior: "smooth" })}>›</button>
      </div>

      <div className="vehicle-name">
        <div>
          <span className="vehicle-make">{selectedModel.name.toUpperCase()} · 3D REFERENCE</span>
          <h3>{vehicle.vehicleModel || "Your vehicle"}</h3>
        </div>
        <span className="vehicle-status"><span /> Selected</span>
      </div>

      <div className="preview-specs">
        <div className="preview-spec">
          <span>Manufacturing year</span>
          <strong>{vehicle.year || "—"}</strong>
        </div>
        <div className="preview-spec">
          <span>Fuel type</span>
          <strong>{fuelLabel}</strong>
        </div>
        <div className="preview-spec">
          <span>Registration city</span>
          <strong>{vehicle.city || "—"}</strong>
        </div>
        <div className="preview-spec">
          <span>Cover selected</span>
          <strong>{coverLabel}</strong>
        </div>
      </div>

      <div className="preview-note">
        <span className="note-icon" aria-hidden="true">i</span>
        <p>
          {selectedModel.name} 3D model by{" "}
          <a href={selectedModel.credit.source} target="_blank" rel="noreferrer">
            {selectedModel.credit.author}
          </a>
          {" "}· {selectedModel.credit.license}. Reference model; exact trim may differ.
        </p>
      </div>
    </aside>
  );
}
