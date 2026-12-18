// "Use my location" helpers for the prayers screen.
// Coordinates are used for one lookup and are never stored or sent anywhere except the prayer-times API.
export const CITY_COORDS = {
  'Cairo': [30.0444, 31.2357],
  'Port Said': [31.2653, 32.3019],
  'Alexandria': [31.2001, 29.9187],
  'Giza': [30.0131, 31.2089],
  'Mansoura': [31.0409, 31.3785],
  'Tanta': [30.7865, 31.0004],
  'Ismailia': [30.5965, 32.2715],
  'Suez': [29.9668, 32.5498],
  'Damietta': [31.4165, 31.8133],
  'Asyut': [27.1783, 31.1859],
  'Luxor': [25.6872, 32.6396],
  'Aswan': [24.0889, 32.8998],
};

export const MAX_CITY_DISTANCE_KM = 80;

export function distanceKm(lat1, lon1, lat2, lon2) {
  const rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2
    + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

// Returns the id of the closest listed city when it is near enough, otherwise null.
export function nearestCityId(lat, lon) {
  let best = null;
  let bestKm = Infinity;
  for (const [id, [cLat, cLon]] of Object.entries(CITY_COORDS)) {
    const km = distanceKm(lat, lon, cLat, cLon);
    if (km < bestKm) { best = id; bestKm = km; }
  }
  return bestKm <= MAX_CITY_DISTANCE_KM ? best : null;
}
