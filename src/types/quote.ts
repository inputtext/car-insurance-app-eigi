/**
 * Shared, provider-neutral contracts for the insurance comparison demo.
 * Day 2 mock providers will normalize their different response formats to Quote.
 */
export type CoverType = "comprehensive" | "third-party";
export type FuelType = "petrol" | "diesel" | "cng" | "electric";
export type AddOn =
  | "zero-depreciation"
  | "roadside-assistance"
  | "engine-protection"
  | "return-to-invoice";

export interface VehicleDetails {
  vehicleModel: string;
  year: number;
  fuelType: FuelType;
  city: string;
  coverType: CoverType;
  addOns: AddOn[];
}

export const DEFAULT_VEHICLE_DETAILS: VehicleDetails = {
  vehicleModel: "Maruti Suzuki Swift VXi",
  year: new Date().getFullYear(),
  fuelType: "petrol",
  city: "Pune",
  coverType: "comprehensive",
  addOns: [],
};

/** Canonical normalized quote shape, used from Day 2 onward. */
export interface Quote {
  id: string;
  provider: string;
  label: "Simulated";
  currency: "INR";
  premium: number;
  policyTerm: {
    startDate: string;
    endDate: string;
    durationMonths: number;
  };
  cover: {
    type: CoverType;
    summary: string;
    ownDamage: boolean;
    thirdPartyLiability: boolean;
  };
  idv: number;
  deductible: number;
  addOns: AddOn[];
  status: "success" | "failed";
  failureReason?: string;
}

export type VehicleFormValues = VehicleDetails;
