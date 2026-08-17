import { prisma } from "../db/prisma.js";
import { parsePrice } from "./parsePrice.js";

// items: [{ brand, model, year, mileageKm, priceText, city, url }]
export async function saveListings({ source, region, items }) {
  let saved = 0;

  for (const item of items) {
    const price = parsePrice(item.priceText);
    if (!price || !item.url || !item.brand || !item.model) continue;

    const vehicle = await prisma.vehicle.upsert({
      where: { brand_model: { brand: item.brand, model: item.model } },
      update: {},
      create: { brand: item.brand, model: item.model },
    });

    await prisma.listing.upsert({
      where: { sourceUrl: item.url },
      update: { price, city: item.city ?? "Unknown", scrapedAt: new Date() },
      create: {
        vehicleId: vehicle.id,
        year: item.year ?? new Date().getFullYear(),
        price,
        mileageKm: item.mileageKm ?? null,
        city: item.city ?? "Unknown",
        region,
        source,
        sourceUrl: item.url,
      },
    });
    saved++;
  }

  return saved;
}
