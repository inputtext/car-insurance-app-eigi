import type { AddOn, Quote, VehicleDetails } from "../types/quote";

export const PROVIDER_IDS = ["aegis", "bharat", "crest"] as const;
export type ProviderId = (typeof PROVIDER_IDS)[number];

const ADDON_PRICES: Record<ProviderId, Partial<Record<AddOn, number>>> = {
  aegis: { "zero-depreciation": 1400, "roadside-assistance": 899, "engine-protection": 1100, "return-to-invoice": 1600 },
  bharat: { "roadside-assistance": 699, "return-to-invoice": 1200 },
  crest: { "zero-depreciation": 1500, "roadside-assistance": 0, "engine-protection": 1300, "return-to-invoice": 1800 },
};

function baseIdv(v: VehicleDetails) {
  const age = Math.max(0, new Date().getFullYear() - v.year);
  return Math.round(650000 * Math.pow(0.9, age));
}
function cityFactor(city: string) {
  const c = city.trim().toLowerCase();
  if (c === "pune") return 1;
  if (c === "mumbai") return 1.08;
  if (c === "delhi") return 1.1;
  if (c === "bengaluru" || c === "bangalore") return 1.05;
  return 0.98;
}
function price(id: ProviderId, v: VehicleDetails) {
  const idv = baseIdv(v);
  const offered = v.addOns.filter((a) => ADDON_PRICES[id][a] !== undefined);
  const addonCost = offered.reduce((sum, a) => sum + (ADDON_PRICES[id][a] ?? 0), 0) * (idv / 650000);
  if (v.coverType === "third-party") {
    const base = { bharat: 2140, aegis: 2890, crest: 3410 }[id];
    return { premium: Math.round(base * cityFactor(v.city)), idv: 0, offered: [] as AddOn[] };
  }
  const fuel = v.fuelType === "electric" ? 1.1 : 1;
  if (id === "bharat") {
    const bIdv = Math.round(idv * 0.85);
    return { premium: Math.round((bIdv * 0.0165 + addonCost) * cityFactor(v.city) * fuel), idv: bIdv, offered };
  }
  const rate = id === "aegis" ? 0.021 : 0.0245;
  return { premium: Math.round((idv * rate + addonCost) * cityFactor(v.city) * fuel), idv, offered };
}
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
const term = () => {
  const start = new Date();
  const end = new Date(start); end.setFullYear(end.getFullYear() + 1);
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
};

/* Raw provider replies — deliberately different formats (Day 2 requirement). */
export async function fetchAegisRaw(v: VehicleDetails) {
  await delay(700);
  const p = price("aegis", v); const t = term();
  return { providerName: "Aegis General", premiumAmount: p.premium, insuredDeclaredValue: p.idv, deductibleAmount: 1000, includedAddOns: p.offered, policyStart: t.start, policyEnd: t.end, coverType: v.coverType };
}
export async function fetchBharatRaw(v: VehicleDetails, fail: boolean) {
  await delay(fail ? 2600 : 1200);
  if (fail) throw new Error("Bharat Shield timed out");
  const p = price("bharat", v); const t = term();
  return { prm_amt: p.premium, idv_val: p.idv, ded_cd: 5000, addons_csv: p.offered.join(","), eff_dt: t.start, exp_dt: t.end, cov: v.coverType === "comprehensive" ? "COMP" : "TP" };
}
export async function fetchCrestRaw(v: VehicleDetails) {
  await delay(1700);
  const p = price("crest", v); const t = term();
  return { quote: { carrier: { name: "Crest Mutual" }, pricing: { total: { amount: p.premium, currency: "INR" } }, vehicle: { idv: p.idv }, excess: { amount: 0 }, extras: p.offered.map((code) => ({ code })), term: { from: t.start, to: t.end }, cover: { kind: v.coverType } } };
}

/* Adapters — each raw format -> common Quote. */
function toQuote(id: ProviderId, v: VehicleDetails, fields: Partial<Quote> & Pick<Quote, "provider" | "premium" | "idv" | "deductible" | "addOns" | "policyTerm">): Quote {
  return {
    id, label: "Simulated", currency: "INR", status: "success",
    cover: {
      type: v.coverType,
      summary: v.coverType === "comprehensive" ? "Own damage + third-party liability" : "Third-party liability only",
      ownDamage: v.coverType === "comprehensive", thirdPartyLiability: true,
    },
    ...fields,
  } as Quote;
}
export const adaptAegis = (raw: Awaited<ReturnType<typeof fetchAegisRaw>>, v: VehicleDetails) =>
  toQuote("aegis", v, { provider: raw.providerName, premium: raw.premiumAmount, idv: raw.insuredDeclaredValue, deductible: raw.deductibleAmount, addOns: raw.includedAddOns, policyTerm: { startDate: raw.policyStart, endDate: raw.policyEnd, durationMonths: 12 } });
export const adaptBharat = (raw: Awaited<ReturnType<typeof fetchBharatRaw>>, v: VehicleDetails) =>
  toQuote("bharat", v, { provider: "Bharat Shield", premium: raw.prm_amt, idv: raw.idv_val, deductible: raw.ded_cd, addOns: (raw.addons_csv ? raw.addons_csv.split(",") : []) as AddOn[], policyTerm: { startDate: raw.eff_dt, endDate: raw.exp_dt, durationMonths: 12 } });
export const adaptCrest = (raw: Awaited<ReturnType<typeof fetchCrestRaw>>, v: VehicleDetails) =>
  toQuote("crest", v, { provider: raw.quote.carrier.name, premium: raw.quote.pricing.total.amount, idv: raw.quote.vehicle.idv, deductible: raw.quote.excess.amount, addOns: raw.quote.extras.map((e) => e.code), policyTerm: { startDate: raw.quote.term.from, endDate: raw.quote.term.to, durationMonths: 12 } });

export async function fetchProviderQuote(id: ProviderId, v: VehicleDetails, simulateFailure: boolean): Promise<Quote> {
  if (id === "aegis") return adaptAegis(await fetchAegisRaw(v), v);
  if (id === "bharat") return adaptBharat(await fetchBharatRaw(v, simulateFailure), v);
  return adaptCrest(await fetchCrestRaw(v), v);
}
