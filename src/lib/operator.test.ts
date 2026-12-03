import { describe, expect, it } from 'vitest';
import { operatorValues } from './operator.mjs';

const env = { OPERATOR_NAME: 'Erika Muster', OPERATOR_STREET: 'Weg 1', OPERATOR_CITY: '12345 Ort', OPERATOR_EMAIL: 'a@b.de' };

describe('operator details', () => {
  it('takes values from the environment, placeholders otherwise', () => {
    expect(operatorValues(env).OPERATOR_NAME).toBe('Erika Muster');
    expect(operatorValues({}).OPERATOR_CITY).toBe('[PLZ Ort]');
  });

  it('fails the deploy build when a value is missing', () => {
    expect(() => operatorValues({ ...env, OPERATOR_EMAIL: ' ', REQUIRE_OPERATOR: 'true' })).toThrow(/OPERATOR_EMAIL/);
    expect(() => operatorValues({ ...env, REQUIRE_OPERATOR: 'true' })).not.toThrow();
  });
});
