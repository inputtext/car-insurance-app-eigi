import type { VehicleDetails } from "../types/quote";

interface VehiclePreviewProps {
  vehicle: VehicleDetails;
}

function CarIllustration() {
  return (
    <svg className="car-illustration" viewBox="0 0 520 300" role="img" aria-label="Illustration of a blue compact car">
      <defs>
        <linearGradient id="carBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#69c5ff" />
          <stop offset=".45" stopColor="#168fe0" />
          <stop offset="1" stopColor="#0752a6" />
        </linearGradient>
        <linearGradient id="carGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d7efff" />
          <stop offset=".3" stopColor="#427ca7" />
          <stop offset="1" stopColor="#152e4c" />
        </linearGradient>
        <filter id="carShadow" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <ellipse cx="264" cy="246" rx="174" ry="17" fill="#233e59" opacity=".18" filter="url(#carShadow)" />
      <g transform="translate(17 13)">
        <path d="M70 185 C83 166 103 151 131 144 L179 95 C193 80 213 72 242 70 L313 73 C333 74 351 84 365 100 L402 145 C426 153 446 164 453 180 L448 204 C444 216 431 221 410 222 L89 221 C68 220 57 211 58 199 Z" fill="url(#carBody)" stroke="#07559a" strokeWidth="3"/>
        <path d="M145 143 L188 100 C199 88 216 82 240 81 L304 84 C320 85 333 94 345 108 L372 145 Z" fill="url(#carGlass)" stroke="#d8efff" strokeWidth="3"/>
        <path d="M252 83 L250 144 M329 96 L352 144" stroke="#d4eaff" strokeWidth="3" opacity=".8"/>
        <path d="M196 96 L173 143 L246 143 L247 83" fill="#213d5b" opacity=".62"/>
        <path d="M262 84 L304 86 C320 87 333 96 345 109 L369 143 L262 143 Z" fill="#214a6d" opacity=".35"/>
        <path d="M88 178 C139 165 196 160 251 161 C326 161 385 170 435 185" fill="none" stroke="#b8e4ff" strokeWidth="3" opacity=".8"/>
        <path d="M65 190 C110 184 147 181 180 182" fill="none" stroke="#074c8e" strokeWidth="4" opacity=".65"/>
        <path d="M380 151 L414 163 L433 179 L398 181 Z" fill="#f7fbff" stroke="#c2e6ff" strokeWidth="2"/>
        <path d="M65 183 L91 171 L111 174 L100 190 L63 197 Z" fill="#f7fbff" stroke="#c4e8ff" strokeWidth="2"/>
        <path d="M61 201 C128 210 218 212 310 210 C373 209 420 208 449 199" fill="none" stroke="#073e7b" strokeWidth="6" opacity=".5"/>
        <path d="M194 153 L194 169 M354 153 L354 171" stroke="#074f8d" strokeWidth="3"/>
        <path d="M211 168 L250 168 M294 168 L337 168" stroke="#c9eaff" strokeWidth="2" opacity=".7"/>
        <g>
          <circle cx="145" cy="207" r="34" fill="#111c2b" />
          <circle cx="145" cy="207" r="23" fill="#a9bac9" stroke="#273c50" strokeWidth="5" />
          <circle cx="145" cy="207" r="10" fill="#334d64" />
          <path d="M145 186 V197 M145 217 V228 M124 207 H135 M155 207 H166 M130 192 L138 200 M152 214 L160 222 M160 192 L152 200 M138 214 L130 222" stroke="#edf6fc" strokeWidth="3" strokeLinecap="round" />
          <circle cx="145" cy="207" r="4" fill="#d9e9f5" />
        </g>
        <g>
          <circle cx="371" cy="207" r="34" fill="#111c2b" />
          <circle cx="371" cy="207" r="23" fill="#a9bac9" stroke="#273c50" strokeWidth="5" />
          <circle cx="371" cy="207" r="10" fill="#334d64" />
          <path d="M371 186 V197 M371 217 V228 M350 207 H361 M381 207 H392 M356 192 L364 200 M378 214 L386 222 M386 192 L378 200 M364 214 L356 222" stroke="#edf6fc" strokeWidth="3" strokeLinecap="round" />
          <circle cx="371" cy="207" r="4" fill="#d9e9f5" />
        </g>
        <path d="M425 191 L448 190 L444 202 L423 205" fill="#ffefc2" opacity=".95" />
      </g>
    </svg>
  );
}

export function VehiclePreview({ vehicle }: VehiclePreviewProps) {
  const coverLabel = vehicle.coverType === "comprehensive" ? "Comprehensive" : "Third-party only";
  const fuelLabel = vehicle.fuelType ? vehicle.fuelType.charAt(0).toUpperCase() + vehicle.fuelType.slice(1) : "—";

  return (
    <aside className="vehicle-preview">
      <div className="preview-heading">
        <div>
          <span className="section-kicker">YOUR VEHICLE</span>
          <h2>Car details</h2>
        </div>
        <span className="preview-step">01</span>
      </div>

      <div className="car-stage">
        <span className="stage-glow" />
        <CarIllustration />
        <span className="stage-caption">VEHICLE PREVIEW</span>
      </div>

      <div className="vehicle-name">
        <div>
          <span className="vehicle-make">MARUTI SUZUKI</span>
          <h3>{vehicle.vehicleModel || "Your vehicle"}</h3>
        </div>
        <span className="vehicle-status"><span /> Selected</span>
      </div>

      <div className="preview-specs">
        <div className="preview-spec"><span>Manufacturing year</span><strong>{vehicle.year || "—"}</strong></div>
        <div className="preview-spec"><span>Fuel type</span><strong>{fuelLabel}</strong></div>
        <div className="preview-spec"><span>Registration city</span><strong>{vehicle.city || "—"}</strong></div>
        <div className="preview-spec"><span>Cover selected</span><strong>{coverLabel}</strong></div>
      </div>

      <div className="preview-note">
        <span className="note-icon" aria-hidden="true">i</span>
        <p>This is a local demonstration. No live insurer data or real quotes are requested.</p>
      </div>
    </aside>
  );
}
