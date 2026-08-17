// Jadwalkan scraping otomatis. Jalankan terpisah dari API server:
//   node src/scheduler/cron.js
import "dotenv/config";
import cron from "node-cron";
import { runScrapeJob } from "../scraper/index.js";

const schedule = process.env.SCRAPE_CRON || "0 3 * * *"; // default: tiap jam 3 pagi

cron.schedule(schedule, () => {
  console.log(`[${new Date().toISOString()}] Menjalankan scrape job terjadwal...`);
  runScrapeJob();
});

console.log(`Scheduler aktif dengan jadwal cron: ${schedule}`);
