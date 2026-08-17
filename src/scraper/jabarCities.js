// Kota/kabupaten yang dianggap termasuk wilayah Jawa Barat, dipakai untuk
// menyaring listing dari sumber yang tidak punya filter provinsi langsung
// (Carsome hanya filter per-kota, Moladin filter per-cabang lelang "JBA - <kota>").
const JABAR_CITIES = [
  "bandung", "bekasi", "bogor", "depok", "cimahi", "sukabumi",
  "tasikmalaya", "cirebon", "karawang", "garut", "purwakarta",
  "subang", "indramayu", "majalengka", "kuningan", "ciamis",
  "banjar", "sumedang", "cianjur", "pangandaran",
];

export function isJabarCity(rawLocation) {
  if (!rawLocation) return false;
  const normalized = rawLocation.toLowerCase();
  return JABAR_CITIES.some((city) => normalized.includes(city));
}
