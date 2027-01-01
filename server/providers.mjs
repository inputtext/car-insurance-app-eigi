// Separate local backend API for the three simulated providers.
// Run: npm run server  (http://localhost:8787)
import { createServer } from "node:http";

const ADDON_PRICES = {
  aegis: { "zero-depreciation": 1400, "roadside-assistance": 899, "engine-protection": 1100, "return-to-invoice": 1600 },
  bharat: { "roadside-assistance": 699, "return-to-invoice": 1200 },
  crest: { "zero-depreciation": 1500, "roadside-assistance": 0, "engine-protection": 1300, "return-to-invoice": 1800 },
};
const NAMES = { aegis: "Aegis General", bharat: "Bharat Shield", crest: "Crest Mutual" };
const DELAYS = { aegis: 700, bharat: 1200, crest: 1700 };

function validate(v) {
  const errors = [];
  if (!v || typeof v !== "object") return ["body must be JSON vehicle details"];
  if (!v.vehicleModel?.trim()) errors.push("vehicleModel is required");
  if (!Number.isInteger(v.year) || v.year < 1990 || v.year > new Date().getFullYear() + 1) errors.push("year is invalid");
  if (!["petrol", "diesel", "electric", "cng", "hybrid"].includes(v.fuelType)) errors.push("fuelType is invalid");
  if (!v.city?.trim()) errors.push("city is required");
  if (!["comprehensive", "third-party"].includes(v.coverType)) errors.push("coverType is invalid");
  if (!Array.isArray(v.addOns)) errors.push("addOns must be an array");
  return errors;
}
function price(id, v) {
  const age = Math.max(0, new Date().getFullYear() - v.year);
  const idv = Math.round(650000 * Math.pow(0.9, age));
  const offered = v.addOns.filter((a) => ADDON_PRICES[id][a] !== undefined);
  const addonCost = offered.reduce((s, a) => s + ADDON_PRICES[id][a], 0) * (idv / 650000);
  const city = { pune: 1, mumbai: 1.08, delhi: 1.1, bengaluru: 1.05, bangalore: 1.05 }[v.city.trim().toLowerCase()] ?? 0.98;
  if (v.coverType === "third-party") {
    return { premium: Math.round({ bharat: 2140, aegis: 2890, crest: 3410 }[id] * city), idv: 0, offered: [] };
  }
  const fuel = v.fuelType === "electric" ? 1.1 : 1;
  if (id === "bharat") {
    const bIdv = Math.round(idv * 0.85);
    return { premium: Math.round((bIdv * 0.0165 + addonCost) * city * fuel), idv: bIdv, offered };
  }
  return { premium: Math.round((idv * (id === "aegis" ? 0.021 : 0.0245) + addonCost) * city * fuel), idv, offered };
}
function rawQuote(id, v) {
  const p = price(id, v);
  const start = new Date(); const end = new Date(start); end.setFullYear(end.getFullYear() + 1);
  const s = start.toISOString().slice(0, 10), e = end.toISOString().slice(0, 10);
  if (id === "aegis") return { providerName: NAMES[id], premiumAmount: p.premium, insuredDeclaredValue: p.idv, deductibleAmount: 1000, includedAddOns: p.offered, policyStart: s, policyEnd: e, coverType: v.coverType, label: "Simulated", currency: "INR" };
  if (id === "bharat") return { prm_amt: p.premium, idv_val: p.idv, ded_cd: 5000, addons_csv: p.offered.join(","), eff_dt: s, exp_dt: e, cov: v.coverType === "comprehensive" ? "COMP" : "TP", label: "Simulated", currency: "INR" };
  return { quote: { carrier: { name: NAMES[id] }, pricing: { total: { amount: p.premium, currency: "INR" } }, vehicle: { idv: p.idv }, excess: { amount: 0 }, extras: p.offered.map((code) => ({ code })), term: { from: s, to: e }, cover: { kind: v.coverType } }, label: "Simulated" };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function createQuoteServer() {
  return createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "content-type");
    res.setHeader("Content-Type", "application/json");
    if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/health") return res.end(JSON.stringify({ ok: true, providers: Object.keys(NAMES), label: "Simulated" }));
    const match = url.pathname.match(/^\/api\/providers\/(aegis|bharat|crest)\/quotes$/);
    if (req.method === "POST" && match) {
      const id = match[1];
      let body = ""; for await (const chunk of req) body += chunk;
      let vehicle; try { vehicle = JSON.parse(body || "{}"); } catch { res.writeHead(400); return res.end(JSON.stringify({ error: "Invalid JSON" })); }
      const errors = validate(vehicle);
      if (errors.length) { res.writeHead(422); return res.end(JSON.stringify({ error: "Validation failed", errors })); }
      const fail = url.searchParams.get("fail");
      await sleep(fail ? 2600 : DELAYS[id]);
      if (fail === "all" || fail === id) { res.writeHead(504); return res.end(JSON.stringify({ error: `${NAMES[id]} timed out`, label: "Simulated" })); }
      return res.end(JSON.stringify(rawQuote(id, vehicle)));
    }
    res.writeHead(404); res.end(JSON.stringify({ error: "Not found" }));
  });
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = process.env.PORT || 8787;
  createQuoteServer().listen(port, () => console.log(`Simulated provider API: http://localhost:${port}/api/health`));
}
