// Ubah teks harga marketplace ("Rp 150.000.000") jadi BigInt rupiah.
export function parsePrice(priceText) {
  if (!priceText) return null;
  const digitsOnly = priceText.replace(/[^0-9]/g, "");
  if (!digitsOnly) return null;
  return BigInt(digitsOnly);
}
