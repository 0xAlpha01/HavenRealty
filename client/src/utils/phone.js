import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

export const isValidInternationalPhone = (value) => {
  const phone = String(value || '').trim();
  if (!phone.startsWith('+')) return false;

  return parsePhoneNumberFromString(phone)?.isValid() || false;
};
