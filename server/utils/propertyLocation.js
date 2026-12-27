const UNITED_STATES = 'United States';
const US_STATE_CODES = new Set([
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL',
  'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME',
  'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
  'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI',
  'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
]);

const isUnitedStates = (country) =>
  String(country || '').trim().toLowerCase() === UNITED_STATES.toLowerCase();

const normalizeCountry = (country) => {
  const value = String(country || UNITED_STATES).trim();
  return isUnitedStates(value) ? UNITED_STATES : value;
};

const normalizePropertyLocation = ({ country, state, postalCode }) => {
  const normalizedCountry = normalizeCountry(country);
  const normalizedState = String(state || '').trim();
  const normalizedPostalCode = String(postalCode || '').trim();
  const isUS = isUnitedStates(normalizedCountry);

  if (!normalizedCountry) return 'Country is required';
  if (!normalizedState) return 'State or region is required';
  if (!normalizedPostalCode) return 'ZIP or postal code is required';
  if (isUS && !US_STATE_CODES.has(normalizedState.toUpperCase())) {
    return 'Select a valid US state or District of Columbia';
  }
  if (isUS && !/^\d{5}(?:-\d{4})?$/.test(normalizedPostalCode)) {
    return 'Enter a valid US ZIP code (12345 or 12345-6789)';
  }

  return null;
};

module.exports = { UNITED_STATES, US_STATE_CODES, isUnitedStates, normalizeCountry, normalizePropertyLocation };
