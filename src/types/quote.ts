/**
 * Provider-neutral quote contract.
 * Day 2 mock providers should normalize their different response formats to this shape.
 * All provider quotes in this training demo must be labelled "Simulated".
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

/** Canonical shape for a normalized provider quote (implemented from Day 2 onward). */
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

/** Day 1 form output; quote execution is deliberately out of scope. */
export type VehicleFormValues = VehicleDetails;
