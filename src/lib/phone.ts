/**
 * Phone validation and E.164 normalisation for WhatsApp deduplication.
 */

export function normalisePhoneE164(countryCode: string, rawNumber: string): string | null {
  const cleanCode = countryCode.replace(/[^\d+]/g, '');
  const prefix = cleanCode.startsWith('+') ? cleanCode : `+${cleanCode}`;
  let digits = rawNumber.replace(/\D/g, '');

  // Strip leading 0 for local formats like 09876543210
  if (digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  // If user pasted country code without + inside the number field for +91
  const codeDigits = prefix.slice(1);
  if (digits.length > 10 && digits.startsWith(codeDigits)) {
    digits = digits.slice(codeDigits.length);
  }

  if (prefix === '+91') {
    // Indian mobile numbers: 10 digits starting with 6-9
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return null;
    }
    return `+91${digits}`;
  }

  // International E.164 total digits between 7 and 15
  const totalDigits = codeDigits.length + digits.length;
  if (digits.length < 6 || totalDigits < 7 || totalDigits > 15) {
    return null;
  }

  return `${prefix}${digits}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}
