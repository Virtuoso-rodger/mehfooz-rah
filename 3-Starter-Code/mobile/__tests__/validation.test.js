import { isValidOtp, isValidPlate, isValidSeats, isValidTime, missingDocs, normalizePkPhone } from '../src/utils/validation';

// Test plan TC-01 and TC-02: equivalence partitioning and boundary values.
describe('normalizePkPhone', () => {
  it('accepts the common Pakistani formats', () => {
    expect(normalizePkPhone('0300 1234567')).toBe('+923001234567');
    expect(normalizePkPhone('+92 300-1234567')).toBe('+923001234567');
    expect(normalizePkPhone('923001234567')).toBe('+923001234567');
    expect(normalizePkPhone('3001234567')).toBe('+923001234567');
  });
  it('rejects numbers that are too short, too long or not mobile', () => {
    expect(normalizePkPhone('0301 234567')).toBeNull();    // TC-01: one digit short
    expect(normalizePkPhone('030012345678')).toBeNull();   // one digit long
    expect(normalizePkPhone('091 1234567')).toBeNull();    // landline
    expect(normalizePkPhone('')).toBeNull();
    expect(normalizePkPhone(undefined)).toBeNull();
  });
});

describe('other validators', () => {
  it('checks OTP length', () => {
    expect(isValidOtp('123456')).toBe(true);
    expect(isValidOtp('12345')).toBe(false);
    expect(isValidOtp('12345a')).toBe(false);
  });
  it('checks seat boundaries', () => {
    expect(isValidSeats(0)).toBe(false);
    expect(isValidSeats(1)).toBe(true);
    expect(isValidSeats(12)).toBe(true);
    expect(isValidSeats(13)).toBe(false);
  });
  it('checks times and plates', () => {
    expect(isValidTime('07:30')).toBe(true);
    expect(isValidTime('24:00')).toBe(false);
    expect(isValidPlate('PSH-1234')).toBe(true);
    expect(isValidPlate('1234')).toBe(false);
  });
  it('lists missing documents', () => {
    expect(missingDocs({ cnic: 'x', licence: 'y' })).toEqual(['registration', 'policeCertificate']);
    expect(missingDocs()).toHaveLength(4);
  });
});
