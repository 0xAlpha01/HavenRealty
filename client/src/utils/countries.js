import countries from 'i18n-iso-countries';
import english from 'i18n-iso-countries/langs/en.json';

countries.registerLocale(english);

export const COUNTRY_OPTIONS = Object.entries(countries.getNames('en'))
  .filter(([code]) => code !== 'XK')
  .map(([value, label]) => ({ value, label }))
  .sort((left, right) => left.label.localeCompare(right.label, 'en'));
