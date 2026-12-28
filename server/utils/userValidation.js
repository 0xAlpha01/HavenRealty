const validator = require('validator');
const { parsePhoneNumberFromString } = require('libphonenumber-js/max');
const { US_STATE_CODES } = require('./propertyLocation');

const normalizeAccountLocation = (country, state) => {
  const countryCode = String(country || '').trim().toUpperCase();
  if (!validator.isISO31661Alpha2(countryCode)) {
    return { error: 'Select a valid country' };
  }

  const region = String(state || '').trim();
  if (countryCode === 'US') {
    const stateCode = region.toUpperCase();
    if (!US_STATE_CODES.has(stateCode)) {
      return { error: 'Select a valid US state or District of Columbia' };
    }
    return { country: countryCode, state: stateCode };
  }

  if (region.length > 100) {
    return { error: 'State or region must be 100 characters or fewer' };
  }

  return { country: countryCode, state: region };
};

const normalizeInternationalPhone = (value) => {
  const phone = String(value || '').trim();
  if (!phone.startsWith('+')) return null;

  const parsedPhone = parsePhoneNumberFromString(phone);
  return parsedPhone?.isValid() ? parsedPhone.number : null;
};

module.exports = { normalizeAccountLocation, normalizeInternationalPhone };
