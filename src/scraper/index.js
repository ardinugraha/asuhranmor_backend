// Entry point scraper — dijalankan terpisah dari API server:
//   npm run scrape
// atau lewat scheduler (lihat src/scheduler/cron.js)
//
// OLX & Mobil123 (src/scraper/sources/olx.js, mobil123.js) TIDAK dipakai di
// sini walau selector-nya sudah benar — kedua situs memblokir traffic
// Playwright di level anti-bot (OLX: connection reset / ERR_HTTP2_PROTOCOL_ERROR,
// Mobil123: HTTP 403), bahkan dengan Chrome asli & user-agent realistis.
// Sumber aktif saat ini (Carsome, Moladin) TIDAK diblokir, tapi datanya
// bukan harga classifieds organik — lihat catatan di masing-masing file
// source untuk detail keterbatasannya.
import "dotenv/config";
import { pathToFileURL } from "node:url";
import { scrapeCarsome } from "./sources/carsome.js";
import { scrapeMoladin } from "./sources/moladin.js";
import { isJabarCity } from "./jabarCities.js";
import { saveListings } from "./saveListings.js";

const REGION = process.env.SCRAPER_REGION || "Jawa Barat";

async function runSource(name, scrapeFn) {
  console.log(`Scraping ${name}...`);
  try {
    const items = (await scrapeFn()).filter((item) => isJabarCity(item.city));
    const saved = await saveListings({ source: name, region: REGION, items });
    console.log(`  -> ${saved} listing disimpan/diupdate (dari ${items.length} kandidat wilayah Jabar)`);
    return saved;
  } catch (err) {
    console.error(`  -> gagal scrape ${name}:`, err.message);
    return 0;
  }
}

export async function runScrapeJob() {
  await runSource("carsome", scrapeCarsome);
  await runSource("moladin", scrapeMoladin);
}

// Jalankan langsung kalau file ini dieksekusi via `node src/scraper/index.js`
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  runScrapeJob().then(() => process.exit(0));
}
