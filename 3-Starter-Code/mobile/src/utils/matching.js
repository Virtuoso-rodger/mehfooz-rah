// Distance-based matching filters (Increment 3 skeleton).
// The geohash range query comes from geofire-common; these pure functions
// filter and sort the candidates so they can be unit-tested without Firebase.

const toMinutes = t => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

// Great-circle distance in kilometres.
export function distanceKm(a, b) {
  const R = 6371;
  const rad = d => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Keeps drivers who are verified, close enough, free, on the right days and within
// the time window; with Pink Cab on, female drivers only. Nearest first.
export function filterDrivers(request, drivers, { radiusKm = 3, windowMin = 30 } = {}) {
  return drivers
    .filter(d => d.status === 'verified')
    .filter(d => d.seatsFree > 0)
    .filter(d => !request.pinkCab || d.gender === 'female')
    .filter(d => request.days.every(day => d.days.includes(day)))
    .filter(d => {
      const t = toMinutes(request.time);
      return t >= toMinutes(d.timing.start) - windowMin && t <= toMinutes(d.timing.end) + windowMin;
    })
    .map(d => ({ ...d, distanceKm: distanceKm(request.pickup, d.home) }))
    .filter(d => d.distanceKm <= radiusKm)
    .sort((x, y) => x.distanceKm - y.distanceKm);
}
