import { useState, type FormEvent } from "react";
import { Button, SelectInput, TextInput } from "./ui";
import {
  DEFAULT_VEHICLE_DETAILS,
  type AddOn,
  type FuelType,
  type VehicleDetails,
} from "../types/quote";

type FormErrors = Partial<Record<keyof VehicleDetails, string>>;

interface VehicleFormProps {
  initialValues?: VehicleDetails;
  onSubmit: (values: VehicleDetails) => void;
  onValuesChange: (values: VehicleDetails) => void;
}

const ADD_ON_OPTIONS: { value: AddOn; label: string; description: string }[] = [
  { value: "zero-depreciation", label: "Zero depreciation", description: "Reduce depreciation deductions on eligible parts." },
  { value: "roadside-assistance", label: "Roadside assistance", description: "Get help with breakdowns and roadside emergencies." },
  { value: "engine-protection", label: "Engine protection", description: "Extra protection for specified engine damage." },
  { value: "return-to-invoice", label: "Return to invoice", description: "Bridge the gap between IDV and invoice value." },
];

export function VehicleForm({ initialValues, onSubmit, onValuesChange }: VehicleFormProps) {
  const [values, setValues] = useState<VehicleDetails>(initialValues ?? DEFAULT_VEHICLE_DETAILS);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  function update<K extends keyof VehicleDetails>(key: K, value: VehicleDetails[K]) {
    const nextValues = { ...values, [key]: value };
    setValues(nextValues);
    onValuesChange(nextValues);
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    setSubmitted(false);
  }

  function toggleAddOn(addOn: AddOn) {
    const nextValues = {
      ...values,
      addOns: values.addOns.includes(addOn)
        ? values.addOns.filter((item) => item !== addOn)
        : [...values.addOns, addOn],
    };
    setValues(nextValues);
    onValuesChange(nextValues);
    setSubmitted(false);
  }

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!values.vehicleModel.trim()) next.vehicleModel = "Enter your vehicle model.";
    if (!Number.isInteger(values.year) || values.year < 2000 || values.year > new Date().getFullYear() + 1) {
      next.year = "Enter a valid model year.";
    }
    if (!values.fuelType) next.fuelType = "Select a fuel type.";
    if (!values.city.trim()) next.city = "Enter your registration city.";
    if (!values.coverType) next.coverType = "Select a cover type.";
    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSubmitted(false);
      return;
    }
    onSubmit(values);
    setSubmitted(true);
  }

  return (
    <form className="vehicle-form" onSubmit={handleSubmit} noValidate>
      <div className="form-heading">
        <div>
          <span className="section-kicker">01 / VEHICLE INFORMATION</span>
          <h2>Existing vehicle details</h2>
          <p>Enter the details once. They’ll stay consistent throughout the demo.</p>
        </div>
        <span className="required-note"><span>*</span> Required</span>
      </div>

      <div className="field-grid">
        <div className="field field-wide">
          <label htmlFor="vehicleModel">Vehicle model <span className="required">*</span></label>
          <TextInput
            id="vehicleModel"
            name="vehicleModel"
            value={values.vehicleModel}
            onChange={(event) => update("vehicleModel", event.target.value)}
            placeholder="e.g. Maruti Suzuki Swift VXi"
            aria-invalid={Boolean(errors.vehicleModel)}
            aria-describedby={errors.vehicleModel ? "vehicleModel-error" : undefined}
            autoComplete="off"
          />
          {errors.vehicleModel && <span className="field-error" id="vehicleModel-error">{errors.vehicleModel}</span>}
        </div>

        <div className="field">
          <label htmlFor="year">Manufacturing year <span className="required">*</span></label>
          <TextInput
            id="year"
            name="year"
            type="number"
            min="2000"
            max={new Date().getFullYear() + 1}
            value={values.year}
            onChange={(event) => update("year", Number(event.target.value))}
            aria-invalid={Boolean(errors.year)}
            aria-describedby={errors.year ? "year-error" : undefined}
          />
          {errors.year && <span className="field-error" id="year-error">{errors.year}</span>}
        </div>

        <div className="field">
          <label htmlFor="fuelType">Fuel type <span className="required">*</span></label>
          <SelectInput
            id="fuelType"
            name="fuelType"
            value={values.fuelType}
            onChange={(event) => update("fuelType", event.target.value as FuelType)}
            aria-invalid={Boolean(errors.fuelType)}
            aria-describedby={errors.fuelType ? "fuelType-error" : undefined}
          >
            <option value="petrol">Petrol</option>
            <option value="diesel">Diesel</option>
            <option value="cng">CNG</option>
            <option value="electric">Electric</option>
          </SelectInput>
          {errors.fuelType && <span className="field-error" id="fuelType-error">{errors.fuelType}</span>}
        </div>

        <div className="field field-wide">
          <label htmlFor="city">Registration city <span className="required">*</span></label>
          <TextInput
            id="city"
            name="city"
            value={values.city}
            onChange={(event) => update("city", event.target.value)}
            placeholder="e.g. Pune"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? "city-error" : undefined}
            autoComplete="address-level2"
          />
          {errors.city && <span className="field-error" id="city-error">{errors.city}</span>}
        </div>
      </div>

      <div className="section-rule" />

      <section className="form-block" aria-labelledby="cover-heading">
        <div className="block-heading">
          <div>
            <span className="section-kicker">02 / COVER PREFERENCE</span>
            <h3 id="cover-heading">What cover do you need?</h3>
          </div>
          <span className="block-note">Choose one</span>
        </div>

        <div className="cover-options" role="radiogroup" aria-label="Cover type">
          <label className={"cover-option " + (values.coverType === "comprehensive" ? "selected" : "")}>
            <input
              type="radio"
              name="coverType"
              value="comprehensive"
              checked={values.coverType === "comprehensive"}
              onChange={() => update("coverType", "comprehensive")}
            />
            <span className="radio-visual" aria-hidden="true" />
            <span className="cover-copy">
              <strong>Comprehensive</strong>
              <small>Own damage + third-party liability</small>
            </span>
            <span className="cover-mark">Popular</span>
          </label>

          <label className={"cover-option " + (values.coverType === "third-party" ? "selected" : "")}>
            <input
              type="radio"
              name="coverType"
              value="third-party"
              checked={values.coverType === "third-party"}
              onChange={() => update("coverType", "third-party")}
            />
            <span className="radio-visual" aria-hidden="true" />
            <span className="cover-copy">
              <strong>Third-party only</strong>
              <small>Third-party liability protection</small>
            </span>
          </label>
        </div>
        {errors.coverType && <span className="field-error">{errors.coverType}</span>}
      </section>

      <div className="section-rule" />

      <section className="form-block" aria-labelledby="addons-heading">
        <div className="block-heading">
          <div>
            <span className="section-kicker">03 / EXTRA PROTECTION</span>
            <h3 id="addons-heading">Optional add-ons</h3>
            <p>Keep the default selection simple, or add extra protection.</p>
          </div>
          <span className="optional-pill">OPTIONAL</span>
        </div>

        <div className="addon-grid">
          {ADD_ON_OPTIONS.map((option) => (
            <label
              className={"addon-option " + (values.addOns.includes(option.value) ? "selected" : "")}
              key={option.value}
            >
              <input
                type="checkbox"
                checked={values.addOns.includes(option.value)}
                onChange={() => toggleAddOn(option.value)}
              />
              <span className="checkbox-visual" aria-hidden="true" />
              <span className="addon-copy">
                <strong>{option.label}</strong>
                <small>{option.description}</small>
              </span>
              <span className="addon-indicator" aria-hidden="true">
                {values.addOns.includes(option.value) ? "−" : "+"}
              </span>
            </label>
          ))}
        </div>
      </section>

      <div className="form-actions">
        <Button className="submit-button" variant="primary" size="lg" type="submit" rightIcon={<span className="button-arrow" aria-hidden="true">↗</span>}>
          Save details
        </Button>
      </div>

      {submitted && (
        <p className="inline-success" role="status">
          <span aria-hidden="true">✓</span> Vehicle details validated successfully.
        </p>
      )}
      {Object.keys(errors).length > 0 && (
        <p className="error-summary" role="alert">Please correct the highlighted fields before continuing.</p>
      )}
    </form>
  );
}
