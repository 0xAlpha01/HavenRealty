const PROTECTED_GROUPS =
  '(?:famil(?:y|ies)|children|kids|singles?|young professionals|adults|men|women|males|females|race|religion|sex|gender|color|national origin|disabilit(?:y|ies)|Christians?|Muslims?|Jews?|Buddhists?|Hindus?|Black people|White people|Asian people|Hispanic people|Latino people|people of color|foreigners|immigrants|disabled people|people with disabilities|people with a disability|wheelchair users)';

const DISCRIMINATORY_COPY_PATTERNS = [
  /\b(?:family[-\s]friendly|adults?\s+only|young professionals)\b/i,
  new RegExp(`\\b(?:no|not for|not suitable for|excluding|exclude|without)\\s+${PROTECTED_GROUPS}\\b`, 'i'),
  new RegExp(`\\b(?:ideal|perfect|best|great|good|suitable|intended|reserved|preferred)\\s+for\\s+${PROTECTED_GROUPS}\\b`, 'i'),
  new RegExp(`\\b(?:only|exclusively|prefer|preferred)\\s+${PROTECTED_GROUPS}\\b`, 'i'),
  new RegExp(`\\b${PROTECTED_GROUPS}\\s+only\\b`, 'i'),
];

const hasDiscriminatoryPreference = (value) =>
  DISCRIMINATORY_COPY_PATTERNS.some((pattern) => pattern.test(String(value || '')));

module.exports = { hasDiscriminatoryPreference };
