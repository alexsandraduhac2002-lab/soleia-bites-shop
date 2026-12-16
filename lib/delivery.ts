// Malibay, Pasay City, Philippines
const SHOP_COORDS: Coords = [121.0014, 14.5375]; // lon, lat
const BASE_FEE = 20; // ₱, covers the first km
const RATE_PER_KM = 5; // ₱ per km after that

// addresses farther than this are almost certainly a geocoding mismatch
// (a loose/incomplete address matching something in another region or
// country), not a real delivery — safer to say "can't calculate" than to
// charge a wild fee
const MAX_PLAUSIBLE_KM = 60;

export type Coords = [number, number]; // [lon, lat], OpenRouteService's order

export type AddressSuggestion = {
  label: string;
  coords: Coords;
};

function peliasUrl(path: string) {
  const url = new URL(`https://api.heigit.org/pelias/v1/${path}`);
  url.searchParams.set("api_key", process.env.ORS_API_KEY!);
  // biases matches toward Metro Manila for a loose/incomplete address —
  // boundary.country=PH would do this more strictly, but it turned out to
  // also exclude real, well-known places (e.g. SM Mall of Asia) from this
  // data source, so MAX_PLAUSIBLE_KM below is the real safety net against
  // a wrong-country match (this happened in testing: "blk 13 Vietnam"
  // matched a street in Germany)
  url.searchParams.set("focus.point.lat", String(SHOP_COORDS[1]));
  url.searchParams.set("focus.point.lon", String(SHOP_COORDS[0]));
  return url;
}

// called as the customer types, so they pick a real place instead of
// typing something the geocoder has to guess at
export async function searchAddress(
  query: string,
): Promise<AddressSuggestion[]> {
  if (!process.env.ORS_API_KEY || !query.trim()) return [];

  const url = peliasUrl("autocomplete");
  url.searchParams.set("text", query);

  const res = await fetch(url);
  if (!res.ok) return [];

  const data = await res.json();
  const features: unknown[] = data.features ?? [];

  return features
    .map((f) => {
      const feature = f as {
        properties?: { label?: string };
        geometry?: { coordinates?: Coords };
      };
      const label = feature.properties?.label;
      const coords = feature.geometry?.coordinates;
      return label && coords ? { label, coords } : null;
    })
    .filter((s): s is AddressSuggestion => s !== null)
    .slice(0, 5);
}

async function geocode(address: string): Promise<Coords | null> {
  const url = peliasUrl("search");
  url.searchParams.set("text", address);
  url.searchParams.set("size", "1");

  const res = await fetch(url);
  if (!res.ok) return null;

  const data = await res.json();
  const coords = data.features?.[0]?.geometry?.coordinates;
  return coords ? (coords as Coords) : null;
}

// the real fee calculation, once we already have coordinates — used both
// when the customer picked a suggestion (exact coords) and as the last
// step after geocoding free-typed text (getDeliveryFee below)
async function feeForCoords(customerCoords: Coords): Promise<number | null> {
  const res = await fetch(
    "https://api.heigit.org/openrouteservice/v2/matrix/driving-car",
    {
      method: "POST",
      headers: {
        Authorization: process.env.ORS_API_KEY!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        locations: [SHOP_COORDS, customerCoords],
        metrics: ["distance"],
      }),
    },
  );
  if (!res.ok) return null;

  const data = await res.json();
  const distanceMeters = data.distances?.[0]?.[1];
  if (typeof distanceMeters !== "number") return null;

  const km = distanceMeters / 1000;
  if (km > MAX_PLAUSIBLE_KM) return null;

  return Math.round((BASE_FEE + Math.max(0, km - 1) * RATE_PER_KM) * 100) / 100;
}

// preferred path: the customer picked a suggestion from the autocomplete
// dropdown, so we already know exactly where they mean
export async function getDeliveryFeeFromCoords(
  coords: Coords,
): Promise<number | null> {
  if (!process.env.ORS_API_KEY) return null;
  return feeForCoords(coords);
}

// fallback path: free-typed text that was never matched to a suggestion
// (e.g. JS-disabled form submission) — geocodes it first, which is the
// less reliable step
export async function getDeliveryFee(
  deliveryAddress: string,
): Promise<number | null> {
  if (!process.env.ORS_API_KEY) return null;

  const coords = await geocode(deliveryAddress);
  if (!coords) return null;

  return feeForCoords(coords);
}
