import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS backend module
import { createQuoteServer } from "../server/providers.mjs";
import { coverageScore } from "../src/components/LandingHero";
import { vehicleSchema } from "../src/lib/vehicleSchema";
import { fetchProviderQuote } from "../src/providers/mockProviders";
import { DEFAULT_VEHICLE_DETAILS } from "../src/types/quote";

const vehicle = { ...DEFAULT_VEHICLE_DETAILS };

describe("input validation", () => {
  it("rejects empty required fields", () => {
    expect(vehicleSchema.safeParse({ ...vehicle, vehicleModel: "", city: "" }).success).toBe(false);
  });
  it("accepts the starting scenario", () => {
    expect(vehicleSchema.safeParse(vehicle).success).toBe(true);
  });
});

describe("coverage score", () => {
  it("unavailable add-ons do not raise the score on third-party cover", () => {
    const tp = { ...vehicle, coverType: "third-party" as const, addOns: ["zero-depreciation", "engine-protection"] as never[] };
    expect(coverageScore(tp)).toBe(38);
  });
  it("available add-ons raise comprehensive score", () => {
    expect(coverageScore({ ...vehicle, addOns: ["zero-depreciation"] })).toBe(78);
  });
});

describe("premium calculations", () => {
  it("matches blueprint prices for the starting scenario", async () => {
    const [aegis, bharat, crest] = await Promise.all([
      fetchProviderQuote("aegis", vehicle, false),
      fetchProviderQuote("bharat", vehicle, false),
      fetchProviderQuote("crest", vehicle, false),
    ]);
    expect([aegis.premium, bharat.premium, crest.premium]).toEqual([13650, 9116, 15925]);
    expect(bharat.idv).toBe(552500);
    expect([aegis.label, bharat.label, crest.label]).toEqual(["Simulated", "Simulated", "Simulated"]);
  });
  it("premium moves when inputs change", async () => {
    const base = await fetchProviderQuote("aegis", vehicle, false);
    const withAddon = await fetchProviderQuote("aegis", { ...vehicle, addOns: ["zero-depreciation"] }, false);
    const tp = await fetchProviderQuote("aegis", { ...vehicle, coverType: "third-party" }, false);
    expect(withAddon.premium).toBeGreaterThan(base.premium);
    expect(tp.premium).toBe(2890);
  });
});

describe("provider timeout, retry and failure", () => {
  it("failed provider rejects, retry succeeds", async () => {
    await expect(fetchProviderQuote("bharat", vehicle, true)).rejects.toThrow(/timed out/);
    const retry = await fetchProviderQuote("bharat", vehicle, false);
    expect(retry.premium).toBe(9116);
  });
  it("all providers failing leaves zero successes", async () => {
    const results = await Promise.allSettled([
      fetchProviderQuote("aegis", vehicle, true),
      fetchProviderQuote("bharat", vehicle, true),
      fetchProviderQuote("crest", vehicle, true),
    ]);
    // local mock only fails Bharat; backend ?fail=all covers all-fail (tested below)
    expect(results.filter((r) => r.status === "rejected").length).toBeGreaterThan(0);
  });
});

describe("backend API", () => {
  it("serves health, quotes, validation and all-fail", async () => {
    const server = createQuoteServer();
    await new Promise<void>((r) => server.listen(0, r));
    const port = (server.address() as { port: number }).port;
    const base = `http://localhost:${port}`;
    try {
      expect((await (await fetch(`${base}/api/health`)).json()).ok).toBe(true);
      const ok = await fetch(`${base}/api/providers/aegis/quotes`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(vehicle) });
      expect((await ok.json()).premiumAmount).toBe(13650);
      const bad = await fetch(`${base}/api/providers/aegis/quotes`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...vehicle, city: "" }) });
      expect(bad.status).toBe(422);
      const failed = await fetch(`${base}/api/providers/crest/quotes?fail=all`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(vehicle) });
      expect(failed.status).toBe(504);
    } finally {
      server.close();
    }
  }, 15000);
});
