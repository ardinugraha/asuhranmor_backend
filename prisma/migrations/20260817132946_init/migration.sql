-- CreateTable
CREATE TABLE "Vehicle" (
    "id" SERIAL NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Listing" (
    "id" SERIAL NOT NULL,
    "vehicleId" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "price" BIGINT NOT NULL,
    "mileageKm" INTEGER,
    "city" TEXT NOT NULL,
    "region" TEXT NOT NULL DEFAULT 'Jawa Barat',
    "source" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "condition" TEXT,
    "scrapedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Listing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceAggregate" (
    "id" SERIAL NOT NULL,
    "vehicleId" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "region" TEXT NOT NULL,
    "avgPrice" BIGINT NOT NULL,
    "medianPrice" BIGINT NOT NULL,
    "minPrice" BIGINT NOT NULL,
    "maxPrice" BIGINT NOT NULL,
    "sampleSize" INTEGER NOT NULL,
    "computedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PriceAggregate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_brand_model_key" ON "Vehicle"("brand", "model");

-- CreateIndex
CREATE UNIQUE INDEX "Listing_sourceUrl_key" ON "Listing"("sourceUrl");

-- CreateIndex
CREATE INDEX "Listing_vehicleId_year_region_idx" ON "Listing"("vehicleId", "year", "region");

-- CreateIndex
CREATE INDEX "Listing_source_idx" ON "Listing"("source");

-- CreateIndex
CREATE INDEX "PriceAggregate_vehicleId_year_region_idx" ON "PriceAggregate"("vehicleId", "year", "region");

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
