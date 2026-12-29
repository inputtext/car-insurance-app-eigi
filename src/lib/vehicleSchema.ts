import { z } from "zod";

export const vehicleSchema = z.object({
  vehicleModel: z.string().trim().min(2, "Vehicle model is required"),
  year: z.number().int().min(1990).max(new Date().getFullYear() + 1),
  fuelType: z.enum(["petrol", "diesel", "electric", "cng", "hybrid"]),
  city: z.string().trim().min(2, "Registration city is required"),
  coverType: z.enum(["comprehensive", "third-party"]),
  addOns: z.array(z.string()).max(4),
});

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
