import type { Quote, VehicleDetails } from "../types/quote";
import { fetchProviderQuote, PROVIDER_IDS, type ProviderId } from "../providers/mockProviders";

export type QuoteResult =
  | { providerId: ProviderId; status: "loading" }
  | { providerId: ProviderId; status: "success"; quote: Quote }
  | { providerId: ProviderId; status: "failed"; error: string };

const NAMES: Record<ProviderId, string> = { aegis: "Aegis General", bharat: "Bharat Shield", crest: "Crest Mutual" };
export const providerName = (id: ProviderId) => NAMES[id];

/** Ask all 3 providers in parallel; each result streams in as it lands. */
export function fetchAllQuotes(
  vehicle: VehicleDetails,
  simulateFailure: boolean,
  onResult: (result: QuoteResult) => void,
) {
  for (const id of PROVIDER_IDS) {
    onResult({ providerId: id, status: "loading" });
    fetchProviderQuote(id, vehicle, simulateFailure && id === "bharat")
      .then((quote) => onResult({ providerId: id, status: "success", quote }))
      .catch((error: Error) => onResult({ providerId: id, status: "failed", error: error.message }));
  }
}

export function retryProvider(
  id: ProviderId,
  vehicle: VehicleDetails,
  onResult: (result: QuoteResult) => void,
) {
  onResult({ providerId: id, status: "loading" });
  fetchProviderQuote(id, vehicle, false)
    .then((quote) => onResult({ providerId: id, status: "success", quote }))
    .catch((error: Error) => onResult({ providerId: id, status: "failed", error: error.message }));
}
