import type { VehicleDetails } from "../types/quote";
import { Vehicle3DViewer } from "./Vehicle3DViewer";
import { useEffect } from "react";
import { CAR_MODELS, type CarModelOption } from "../data/carModels";
import { Badge, Button } from "./ui";

interface VehiclePreviewProps {
  vehicle: VehicleDetails;
  selectedModel: CarModelOption;
  onSelectModel: (model: CarModelOption) => void;
}

export function VehiclePreview({ vehicle, selectedModel, onSelectModel }: VehiclePreviewProps) {
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const handle = idle(() => {
      for (const model of CAR_MODELS) {
        if (model.id !== selectedModel.id) void fetch(model.file).catch(() => undefined);
      }
    });
    return () => window.cancelIdleCallback?.(handle as number);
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

      <div className="model-selector" role="radiogroup" aria-label="Choose a car model">
        {CAR_MODELS.map((model) => (
          <Button
            key={model.id}
            type="button"
            variant="outline"
            size="sm"
            role="radio"
            aria-checked={model.id === selectedModel.id}
            tabIndex={model.id === selectedModel.id ? 0 : -1}
            className={`model-chip${model.id === selectedModel.id ? " active" : ""}`}
            onClick={() => onSelectModel(model)}
            onKeyDown={(event) => {
              const currentIndex = CAR_MODELS.findIndex((item) => item.id === model.id);
              let nextIndex = currentIndex;
              if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % CAR_MODELS.length;
              else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex - 1 + CAR_MODELS.length) % CAR_MODELS.length;
              else if (event.key === "Home") nextIndex = 0;
              else if (event.key === "End") nextIndex = CAR_MODELS.length - 1;
              else return;
              event.preventDefault();
              const nextModel = CAR_MODELS[nextIndex];
              onSelectModel(nextModel);
              const nextButton = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[nextIndex];
              nextButton?.focus();
            }}
          >
            <strong>{model.name}</strong>
            <small>{model.fuelType === "electric" ? "Electric" : "Petrol"}{model.year ? ` · ${model.year}` : ""}</small>
          </Button>
        ))}
      </div>

      <div className="vehicle-name">
        <div>
          <span className="vehicle-make">{selectedModel.name.toUpperCase()} · 3D REFERENCE</span>
          <h3>{vehicle.vehicleModel || "Your vehicle"}</h3>
        </div>
        <Badge tone="success" dot className="vehicle-status">Selected</Badge>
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
