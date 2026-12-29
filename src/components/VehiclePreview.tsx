import type { VehicleDetails } from "../types/quote";
import { Vehicle3DViewer } from "./Vehicle3DViewer";

interface VehiclePreviewProps {
  vehicle: VehicleDetails;
}

export function VehiclePreview({ vehicle }: VehiclePreviewProps) {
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
        <Vehicle3DViewer />
      </div>

      <div className="vehicle-name">
        <div>
          <span className="vehicle-make">SUZUKI SWIFT · 3D REFERENCE</span>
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
          Suzuki Swift 3D model by{" "}
          <a
            href="https://sketchfab.com/3d-models/suzuki-swift-218c3c0c6afd4d0eb343bd50d8868fd0"
            target="_blank"
            rel="noreferrer"
          >
            Casacade Models
          </a>
          {" "}· CC BY 4.0. The model is a 2022 reference and may differ from the exact VXi trim.
        </p>
      </div>
    </aside>
  );
}
