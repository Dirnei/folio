// Operator details for Impressum and Datenschutzerklärung, read from environment variables
// when the site is built (GitHub: repository variables, see README "Hosting").

/** Variable name → placeholder shown when it is not set. */
export const OPERATOR_FIELDS = {
  OPERATOR_NAME: 'Vorname Nachname',
  OPERATOR_STREET: 'Straße Hausnummer',
  OPERATOR_CITY: 'PLZ Ort',
  OPERATOR_EMAIL: 'E-Mail-Adresse',
};

/**
 * The values to insert. Missing ones become visible placeholders, unless
 * REQUIRE_OPERATOR=true (the deploy build): then a missing value fails the build.
 * @param {Record<string, string | undefined>} env
 * @returns {Record<string, string>}
 */
export function operatorValues(env = process.env) {
  const keys = Object.keys(OPERATOR_FIELDS);
  const missing = keys.filter((k) => !env[k]?.trim());
  if (missing.length && env.REQUIRE_OPERATOR === 'true') {
    throw new Error(
      `Impressum/Datenschutz: ${missing.join(', ')} not set. ` +
        'Add them under Settings → Secrets and variables → Actions → Variables.',
    );
  }
  return Object.fromEntries(keys.map((k) => [k, env[k]?.trim() || `[${OPERATOR_FIELDS[k]}]`]));
}
