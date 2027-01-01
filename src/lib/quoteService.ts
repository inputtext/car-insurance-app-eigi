import type { Quote, VehicleDetails } from "../types/quote";
import { adaptAegis, adaptBharat, adaptCrest, fetchProviderQuote, PROVIDER_IDS, type ProviderId } from "../providers/mockProviders";

export type FailureMode = "none" | "one" | "all";
export type QuoteResult =
  | { providerId: ProviderId; status: "loading" }
  | { providerId: ProviderId; status: "success"; quote: Quote }
  | { providerId: ProviderId; status: "failed"; error: string };

const NAMES: Record<ProviderId, string> = { aegis: "Aegis General", bharat: "Bharat Shield", crest: "Crest Mutual" };
export const providerName = (id: ProviderId) => NAMES[id];
const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? "http://localhost:8787";

/** Ask the separate local backend API; fall back to local mock functions
 *  only when the backend is not running (e.g. hosted demo). */
async function fetchViaApi(id: ProviderId, vehicle: VehicleDetails, failureMode: FailureMode): Promise<Quote> {
  const fail = failureMode === "all" ? "all" : failureMode === "one" && id === "bharat" ? "bharat" : "";
  const res = await fetch(`${API_BASE}/api/providers/${id}/quotes${fail ? `?fail=${fail}` : ""}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(vehicle),
  });
  const raw = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(raw.error ?? `${NAMES[id]} failed (${res.status})`);
  if (id === "aegis") return adaptAegis(raw, vehicle);
  if (id === "bharat") return adaptBharat(raw, vehicle);
  return adaptCrest(raw, vehicle);
}

async function fetchOne(id: ProviderId, vehicle: VehicleDetails, failureMode: FailureMode): Promise<Quote> {
  try {
    return await fetchViaApi(id, vehicle, failureMode);
  } catch (error) {
    // A real provider failure (timeout/504) must surface, not fall back.
    if (error instanceof Error && /timed out|Validation/.test(error.message)) throw error;
    const failLocal = failureMode === "all" || (failureMode === "one" && id === "bharat");
    return fetchProviderQuote(id, vehicle, failLocal);
  }
}

export function fetchAllQuotes(vehicle: VehicleDetails, failureMode: FailureMode, onResult: (r: QuoteResult) => void) {
  for (const id of PROVIDER_IDS) {
    onResult({ providerId: id, status: "loading" });
    fetchOne(id, vehicle, failureMode)
      .then((quote) => onResult({ providerId: id, status: "success", quote }))
      .catch((error: Error) => onResult({ providerId: id, status: "failed", error: error.message }));
  }
}

export function retryProvider(id: ProviderId, vehicle: VehicleDetails, onResult: (r: QuoteResult) => void) {
  onResult({ providerId: id, status: "loading" });
  fetchOne(id, vehicle, "none")
    .then((quote) => onResult({ providerId: id, status: "success", quote }))
    .catch((error: Error) => onResult({ providerId: id, status: "failed", error: error.message }));
}
