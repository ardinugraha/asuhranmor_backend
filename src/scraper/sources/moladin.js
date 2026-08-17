// Selector dikonfirmasi manual dari DOM live Moladin (Agustus 2026).
// CATATAN: Moladin adalah platform lelang B2B (JBA), bukan classifieds
// konsumen — harga cenderung mencerminkan harga lelang/dealer, bukan
// harga jual-beli organik antar individu. Lokasi berbasis nama cabang
// lelang ("JBA - Bandung"), difilter belakangan lewat jabarCities.js.
import { chromium } from "playwright";
import { extractYearBrandModel } from "../brands.js";

const URL = "https://moladin.com/beli-mobil-bekas";

export async function scrapeMoladin() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.goto(URL, { waitUntil: "networkidle", timeout: 30000 });

  const rawCards = await page.$$eval(".card.cars-card", (cards) =>
    cards.map((card) => {
      const anchor = card.querySelector("a");
      const priceEl = card.querySelector(".price.custom-price");
      const titleEl = card.querySelector(".product_title");
      const locationEl = card.querySelector(".custom-location");
      return {
        priceText: priceEl?.textContent?.trim(),
        titleText: titleEl?.textContent?.replace(/\s+/g, " ").trim(),
        city: locationEl?.textContent?.trim(),
        url: anchor?.href,
      };
    })
  );

  await browser.close();

  return rawCards
    .filter((c) => c.url && c.priceText && c.titleText)
    .map((c) => {
      const { year, brand, model } = extractYearBrandModel(c.titleText);
      return { brand, model, year, mileageKm: null, priceText: c.priceText, city: c.city, url: c.url };
    });
}
