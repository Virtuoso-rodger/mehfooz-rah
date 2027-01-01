import { distanceKm, filterDrivers } from '../src/utils/matching';

const pickup = { lat: 34.0151, lng: 71.5249 }; // Peshawar
const base = {
  status: 'verified', seatsFree: 2, gender: 'male',
  days: ['mon', 'tue', 'wed', 'thu', 'fri'],
  timing: { start: '07:00', end: '14:00' },
  home: { lat: 34.02, lng: 71.53 },
};
const request = { pickup, time: '07:30', days: ['mon', 'wed'], pinkCab: false };

describe('distanceKm', () => {
  it('is zero for the same point and about 111 km per degree of latitude', () => {
    expect(distanceKm(pickup, pickup)).toBe(0);
    expect(distanceKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(111.2, 0);
  });
});

describe('filterDrivers', () => {
  it('keeps only verified drivers with free seats', () => {
    const out = filterDrivers(request, [
      { ...base, id: 'a' },
      { ...base, id: 'b', status: 'pending' },
      { ...base, id: 'c', seatsFree: 0 },           // TC-08: boundary, no seats
    ]);
    expect(out.map(d => d.id)).toEqual(['a']);
  });

  it('with Pink Cab on, lists only female drivers', () => {   // TC-07
    const out = filterDrivers({ ...request, pinkCab: true }, [
      { ...base, id: 'm' },
      { ...base, id: 'f', gender: 'female' },
    ]);
    expect(out.map(d => d.id)).toEqual(['f']);
  });

  it('drops drivers out of range and sorts nearest first', () => {
    const out = filterDrivers(request, [
      { ...base, id: 'far', home: { lat: 34.2, lng: 71.5 } },
      { ...base, id: 'mid', home: { lat: 34.03, lng: 71.54 } },
      { ...base, id: 'near', home: { lat: 34.016, lng: 71.525 } },
    ]);
    expect(out.map(d => d.id)).toEqual(['near', 'mid']);
  });

  it('drops drivers who do not work the requested days or time', () => {
    const out = filterDrivers(request, [
      { ...base, id: 'weekend', days: ['sat'] },
      { ...base, id: 'late', timing: { start: '15:00', end: '20:00' } },
    ]);
    expect(out).toHaveLength(0);
  });
});
