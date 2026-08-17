// Selector dikonfirmasi manual dari DOM live OLX (Agustus 2026).
// Region "Jawa Barat" = slug jawa-barat_g2000009. Cek robots.txt sebelum
// menambah filter query (harga/tahun/km/transmisi/tipe mobil di-disallow).
import { chromium } from "playwright";

const BASE_URL = "https://www.olx.co.id";
const REGION_PATH = "jawa-barat_g2000009/mobil-bekas_c198";

// "2018 - 155.000-160.000 km" -> { year: 2018, mileageKm: 157500 }
function parseSubTitle(subTitle) {
  const match = subTitle?.match(/(\d{4})\s*-\s*([\d.]+)-([\d.]+)\s*km/);
  if (!match) return { year: null, mileageKm: null };

  const year = Number(match[1]);
  const low = Number(match[2].replace(/\./g, ""));
  const high = Number(match[3].replace(/\./g, ""));
  return { year, mileageKm: Math.round((low + high) / 2) };
}

export async function scrapeOlxPage(page = 1) {
  const browser = await chromium.launch();
  const browserPage = await browser.newPage();

  const url = `${BASE_URL}/${REGION_PATH}?page=${page}`;
  await browserPage.goto(url, { waitUntil: "domcontentloaded" });

  const rawCards = await browserPage.$$eval('[data-aut-id="itemBox"]', (cards) =>
    cards.map((card) => {
      const anchor = card.querySelector("a");
      const details = card.querySelector('[data-aut-id="itemDetails"]');
      return {
        title: card.querySelector('[data-aut-id="itemTitle"]')?.textContent?.trim(),
        priceText: card.querySelector('[data-aut-id="itemPrice"]')?.textContent?.trim(),
        subTitle: card.querySelector('[data-aut-id="itemSubTitle"]')?.textContent?.trim(),
        city: details?.childNodes[0]?.textContent?.trim(),
        href: anchor?.getAttribute("href"),
      };
    })
  );

  await browser.close();

  return rawCards
    .filter((c) => c.href && c.priceText)
    .map((c) => ({
      title: c.title,
      priceText: c.priceText,
      city: c.city,
      url: c.href.startsWith("http") ? c.href : `${BASE_URL}${c.href}`,
      ...parseSubTitle(c.subTitle),
    }));
}
