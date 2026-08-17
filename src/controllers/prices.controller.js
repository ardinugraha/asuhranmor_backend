import { prisma } from "../db/prisma.js";

export async function getAveragePrice(req, res) {
  const { brand, model, year, region } = req.query;

  if (!brand || !model) {
    return res.status(400).json({ error: "brand dan model wajib diisi" });
  }

  const vehicle = await prisma.vehicle.findUnique({
    where: { brand_model: { brand, model } },
  });

  if (!vehicle) {
    return res.status(404).json({ error: "Kendaraan tidak ditemukan" });
  }

  const where = {
    vehicleId: vehicle.id,
    region: region || "Jawa Barat",
    ...(year ? { year: Number(year) } : {}),
  };

  const aggregate = await prisma.listing.aggregate({
    where,
    _avg: { price: true },
    _min: { price: true },
    _max: { price: true },
    _count: true,
  });

  const toNumber = (v) => (v === null || v === undefined ? null : Number(v));

  res.json({
    vehicle: `${vehicle.brand} ${vehicle.model}`,
    year: year ? Number(year) : "semua tahun",
    region: where.region,
    sampleSize: aggregate._count,
    avgPrice: toNumber(aggregate._avg.price),
    minPrice: toNumber(aggregate._min.price),
    maxPrice: toNumber(aggregate._max.price),
  });
}

export async function listVehicles(_req, res) {
  const vehicles = await prisma.vehicle.findMany({ orderBy: { brand: "asc" } });
  res.json(vehicles);
}

export async function getListings(req, res) {
  const { brand, model, year, region } = req.query;

  if (!brand || !model) {
    return res.status(400).json({ error: "brand dan model wajib diisi" });
  }

  const vehicle = await prisma.vehicle.findUnique({
    where: { brand_model: { brand, model } },
  });

  if (!vehicle) {
    return res.status(404).json({ error: "Kendaraan tidak ditemukan" });
  }

  const where = {
    vehicleId: vehicle.id,
    region: region || "Jawa Barat",
    ...(year ? { year: Number(year) } : {}),
  };

  const listings = await prisma.listing.findMany({
    where,
    orderBy: { price: "asc" },
    select: {
      id: true,
      year: true,
      price: true,
      mileageKm: true,
      city: true,
      source: true,
      sourceUrl: true,
      scrapedAt: true,
    },
  });

  res.json(
    listings.map((l) => ({
      ...l,
      price: Number(l.price),
    }))
  );
}
