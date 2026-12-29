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
  const addOnLabel = vehicle.addOns.length
    ? `${vehicle.addOns.length} selected`
    : "None selected";

  return (
    <aside className="vehicle-preview">
      <div className="preview-heading">
        <div>
          <span className="section-kicker">THE VEHICLE</span>
          <h2>In focus</h2>
        </div>
        <span className="preview-index">01 / 01</span>
      </div>

      <div className="car-stage car-stage-3d">
        <span className="stage-glow" />
        <Vehicle3DViewer />
        <span className="stage-caption">REFERENCE MODEL · 2022</span>
      </div>

      <div className="vehicle-name">
        <div>
          <span className="vehicle-make">VEHICLE PROFILE</span>
          <h3>{vehicle.vehicleModel || "Your vehicle"}</h3>
        </div>
        <span className="vehicle-status"><span /> Profile live</span>
      </div>

      <div className="preview-specs">
        <div className="preview-spec">
          <span>Model year</span>
          <strong>{vehicle.year || "—"}</strong>
        </div>
        <div className="preview-spec">
          <span>Fuel</span>
          <strong>{fuelLabel}</strong>
        </div>
        <div className="preview-spec">
          <span>Registration city</span>
          <strong>{vehicle.city || "—"}</strong>
        </div>
        <div className="preview-spec">
          <span>Selected cover</span>
          <strong>{coverLabel}</strong>
        </div>
        <div className="preview-spec">
          <span>Optional add-ons</span>
          <strong>{addOnLabel}</strong>
        </div>
      </div>

      <div className="preview-note">
        <span className="note-index">i</span>
        <p>
          3D reference by{" "}
          <a
            href="https://sketchfab.com/3d-models/suzuki-swift-218c3c0c6afd4d0eb343bd50d8868fd0"
            target="_blank"
            rel="noreferrer"
          >
            Casacade Models
          </a>
          {" "}· CC BY 4.0. This 2022 model may differ from the exact VXi trim.
        </p>
      </div>
    </aside>
  );
}
