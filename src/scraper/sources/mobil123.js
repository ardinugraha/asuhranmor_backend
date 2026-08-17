// Selector dikonfirmasi manual dari DOM live Mobil123 (Agustus 2026).
// PENTING: data-price-raw, data-location, data-phone di setiap card
// SENGAJA diobfuscate (anti-scraping). Jangan pakai attribute itu —
// ambil harga & lokasi dari teks yang benar-benar dirender (visible text).
import { chromium } from "playwright";

const BASE_URL = "https://www.mobil123.com";
const REGION_PATH = "mobil-bekas-dijual/indonesia_jawa-barat";

export async function scrapeMobil123Page(page = 1, pageSize = 25) {
  const browser = await chromium.launch();
  const browserPage = await browser.newPage();

  const url = `${BASE_URL}/${REGION_PATH}?page_size=${pageSize}&page_number=${page}`;
  await browserPage.goto(url, { waitUntil: "domcontentloaded" });

  const rawCards = await browserPage.$$eval(
    "article.listing.listing--card",
    (cards) =>
      cards.map((card) => {
        const priceEl = card.querySelector(".listing__price");
        const locationIcon = card.querySelector(".icon--location");
        return {
          make: card.getAttribute("data-make"),
          model: card.getAttribute("data-model"),
          year: card.getAttribute("data-year"),
          mileage: card.getAttribute("data-mileage"),
          url: card.getAttribute("data-url"),
          priceText: priceEl?.textContent?.trim(),
          city: locationIcon?.parentElement?.textContent?.trim(),
        };
      })
  );

  await browser.close();

  return rawCards
    .filter((c) => c.url && c.priceText)
    .map((c) => ({
      brand: c.make,
      model: c.model,
      year: c.year ? Number(c.year) : null,
      mileageKm: c.mileage ? Number(c.mileage) : null,
      priceText: c.priceText,
      city: c.city,
      url: c.url,
    }));
}
