// Dipakai untuk memecah judul listing jadi brand + model, terlepas dari
// variasi casing/format tiap sumber ("Suzuki Ignis" vs "NISSAN LIVINA").
export const KNOWN_BRANDS = [
  "Toyota", "Honda", "Suzuki", "Daihatsu", "Mitsubishi", "Nissan",
  "Hyundai", "Wuling", "Mazda", "BMW", "Mercedes-Benz", "Kia",
  "Isuzu", "Chevrolet", "Datsun", "DFSK", "Ford",
];

function normalize(text) {
  return text.toLowerCase().replace(/-/g, " ").replace(/\s+/g, " ").trim();
}

export function splitBrandModel(title) {
  const cleaned = title.replace(/\s+/g, " ").trim();
  const normalizedCleaned = normalize(cleaned);

  const brand = KNOWN_BRANDS.find((b) =>
    normalizedCleaned.startsWith(normalize(b))
  );

  if (!brand) {
    return { brand: "Lainnya", model: cleaned };
  }

  // normalize() is length-preserving char-for-char (only lowercases / swaps "-" for " "),
  // so the matched prefix length in normalized space maps directly back onto `cleaned`.
  const model = cleaned.slice(normalize(brand).length).trim();
  return { brand, model: model || cleaned };
}

// "2019 Toyota YARIS S TRD 1.5" -> { year: 2019, brand: "Toyota", model: "YARIS S TRD 1.5" }
export function extractYearBrandModel(rawTitle) {
  const cleaned = rawTitle.replace(/\s+/g, " ").trim();
  const match = cleaned.match(/^(\d{4})\s+(.+)$/);

  if (!match) {
    return { year: null, ...splitBrandModel(cleaned) };
  }

  const { brand, model } = splitBrandModel(match[2]);
  return { year: Number(match[1]), brand, model };
}
