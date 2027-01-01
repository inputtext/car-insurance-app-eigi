import type { FuelType } from "../types/quote";

/**
 * Selectable 3D car catalog. Names follow the supplied file names.
 * Selecting a car updates the same VehicleDetails the form edits, so the
 * Day 2 providers and Day 3 comparison always quote the car on screen.
 * The starting scenario stays the new Swift VXi, petrol, Pune.
 */
export interface CarModelOption {
  id: string;
  name: string;
  vehicleModel: string;
  year?: number;
  fuelType: FuelType;
  file: string;
  credit: { author: string; license: string; source: string };
}

export const CAR_MODELS: CarModelOption[] = [
  {
    id: "suzuki-swift",
    name: "Maruti Suzuki Swift VXi",
    vehicleModel: "Maruti Suzuki Swift VXi",
    fuelType: "petrol",
    file: `${import.meta.env.BASE_URL}models/suzuki_swift.glb`,
    credit: {
      author: "Casacade Models",
      license: "CC BY 4.0",
      source: "https://sketchfab.com/3d-models/suzuki-swift-218c3c0c6afd4d0eb343bd50d8868fd0",
    },
  },
  {
    id: "bmw-m4-gt3-evo",
    name: "2025 BMW M4 GT3 EVO G82",
    vehicleModel: "BMW M4 GT3 EVO",
    year: 2025,
    fuelType: "petrol",
    file: `${import.meta.env.BASE_URL}models/bmw-m4-gt3-evo.glb`,
    credit: {
      author: "Ddiaz Design",
      license: "CC BY-NC-SA 4.0",
      source: "https://sketchfab.com/3d-models/2025-bmw-m4-gt3-evo-g82-113f83dd87064697a5ec2511d280b9d5",
    },
  },
  {
    id: "bmw-i4-m50",
    name: "2021 BMW i4 M50 xDrive G26",
    vehicleModel: "BMW i4 M50 xDrive",
    year: 2021,
    fuelType: "electric",
    file: `${import.meta.env.BASE_URL}models/bmw-i4-m50.glb`,
    credit: {
      author: "Ddiaz Design",
      license: "CC BY-NC-SA 4.0",
      source: "https://sketchfab.com/3d-models/2021-bmw-i4-m50-xdrive-g26-c738b510b346407caabd3414aff87c24",
    },
  },
  {
    id: "bmw-x5-m",
    name: "2016 BMW X5 M",
    vehicleModel: "BMW X5 M",
    year: 2016,
    fuelType: "petrol",
    file: `${import.meta.env.BASE_URL}models/bmw-x5-m.glb`,
    credit: {
      author: "Ddiaz Design",
      license: "CC BY-NC-SA 4.0",
      source: "https://sketchfab.com/3d-models/2016-bmw-x5-m-349f567cc7614acabd91a297a8e4dc75",
    },
  },
  {
    id: "bmw-x6-m",
    name: "2016 BMW X6 M",
    vehicleModel: "BMW X6 M",
    year: 2016,
    fuelType: "petrol",
    file: `${import.meta.env.BASE_URL}models/bmw-x6-m.glb`,
    credit: {
      author: "Ddiaz Design",
      license: "CC BY-NC-SA 4.0",
      source: "https://sketchfab.com/3d-models/2016-bmw-x6-m-9cba50132a864bd79bfab48bd631574d",
    },
  },
  {
    id: "bmw-x7-m60i",
    name: "BMW X7 M60i",
    vehicleModel: "BMW X7 M60i",
    fuelType: "petrol",
    file: `${import.meta.env.BASE_URL}models/bmw-x7-m60i.glb`,
    credit: {
      author: "KOElkast1007",
      license: "Sketchfab Standard",
      source: "https://sketchfab.com/3d-models/bmw-x7-m60i-5664218111d345c6b79c64ae48c6dd8b",
    },
  },
];
