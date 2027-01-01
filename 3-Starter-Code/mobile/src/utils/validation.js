// Turns a Pakistani mobile number into E.164 (+92XXXXXXXXXX), or returns null.
// Accepts 03XXXXXXXXX, 3XXXXXXXXX, 923XXXXXXXXX and +923XXXXXXXXX, with spaces or dashes.
export function normalizePkPhone(input) {
  if (typeof input !== 'string') return null;
  const digits = input.replace(/[\s-]/g, '').replace(/^\+/, '');
  let local;
  if (/^03\d{9}$/.test(digits)) local = digits.slice(1);
  else if (/^3\d{9}$/.test(digits)) local = digits;
  else if (/^923\d{9}$/.test(digits)) local = digits.slice(2);
  else return null;
  return `+92${local}`;
}

export function isValidOtp(code) {
  return typeof code === 'string' && /^\d{6}$/.test(code);
}

// Vehicle plates vary across provinces, so only basic shape is checked: letters, then digits.
export function isValidPlate(plate) {
  return typeof plate === 'string' && /^[A-Z]{2,4}[- ]?\d{1,4}$/i.test(plate.trim());
}

export function isValidSeats(n) {
  return Number.isInteger(n) && n >= 1 && n <= 12;
}

// "HH:MM", 24-hour.
export function isValidTime(t) {
  return typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
}

export const REQUIRED_DOCS = ['cnic', 'licence', 'registration', 'policeCertificate'];

export function missingDocs(docs = {}) {
  return REQUIRED_DOCS.filter(k => !docs[k]);
}
