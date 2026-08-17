// Selector dikonfirmasi manual dari DOM live Carsome (Agustus 2026).
// CATATAN:
// - Carsome tidak punya filter provinsi, hanya per-kota. Dari daftar kota yang
//   tersedia di filter lokasi mereka, cuma Bekasi & Bogor yang masuk Jawa Barat
//   (dropdown-nya cuma berisi 7 kota total, kebanyakan Jabodetabek non-Jabar).
// - Filter per-kota via query param `?locationIds=<kota>` (dikonfirmasi lewat
//   network request pas klik filter di UI) menghasilkan ~18-20 listing KHUSUS
//   kota itu per halaman -> di-scrape terpisah per kota Jabar biar tidak
//   "kepotong" kalau digabung dalam satu request (limit render tetap ~20/request).
// - Belum ketemu mekanisme paginasi lanjutan yang jalan (scroll & ?page=N
//   sama-sama tidak menambah listing baru) -> tiap kota baru dapat 1 halaman.
// - Harga di sini harga jual Carsome (dealer fixed-price), BUKAN harga
//   listing organik seperti classifieds (OLX/Mobil123).
import { chromium } from "playwright";
import { extractYearBrandModel } from "../brands.js";

const BASE_URL = "https://www.carsome.id/beli-mobil-bekas";
const JABAR_LOCATION_IDS = ["bekasi", "bogor"];

async function scrapeCarsomeCity(browser, locationId) {
  const page = await browser.newPage();
  await page.goto(`${BASE_URL}?locationIds=${locationId}`, {
    waitUntil: "networkidle",
    timeout: 30000,
  });

  const rawCards = await page.$$eval(".list-card__item", (items) =>
    items.map((item) => {
      const titleAnchor = item.querySelector(".mod-b-card__title");
      const priceEl = item.querySelector(".mod-car-price__value--cash");
      const infoSpans = item.querySelectorAll(".mod-b-card__car-other > span");
      const cityEl = infoSpans[infoSpans.length - 1];

      return {
        titleText: titleAnchor?.textContent?.replace(/\s+/g, " ").trim(),
        priceText: priceEl?.textContent?.replace(/\s+/g, " ").trim(),
        city: cityEl?.textContent?.trim(),
        url: titleAnchor?.href,
      };
    })
  );

  await page.close();
  return rawCards;
}

export async function scrapeCarsome() {
  const browser = await chromium.launch();

  let rawCards = [];
  for (const locationId of JABAR_LOCATION_IDS) {
    const cards = await scrapeCarsomeCity(browser, locationId);
    rawCards = rawCards.concat(cards);
  }

  await browser.close();

  return rawCards
    .filter((c) => c.url && c.priceText && c.titleText)
    .map((c) => {
      const { year, brand, model } = extractYearBrandModel(c.titleText);
      const priceText = c.priceText.replace(/^Harga Cash:\s*/i, "");
      return { brand, model, year, mileageKm: null, priceText, city: c.city, url: c.url };
    });
}
