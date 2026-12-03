import { describe, it, expect, vi } from 'vitest';

// The store creates the local file storage backend on import, which feature-detects on window.
vi.hoisted(() => {
  globalThis.window ??= {};
});

import { evaluateCondition } from './conditionEvaluator.js';

const yamlParts = {
  status: 'active',
  schema: [
    {
      name: 'orders',
      physicalType: 'table',
      customProperties: [{ property: 'retentionClass', value: 'long', vendor: 'acme' }],
    },
    { name: 'order_events', physicalType: 'topic', customProperties: { retentionClass: 'short' } },
  ],
};

// The context a property's drawer passes: its own values, and the schema it belongs to
const propertyIn = (schemaIndex, values = {}) => ({ ...values, $scopes: { schema: yamlParts.schema[schemaIndex] } });

describe('evaluateCondition', () => {
  it("reads a standard field of the property's own schema", () => {
    expect(evaluateCondition("schema.physicalType == 'table'", yamlParts, propertyIn(0))).toBe(true);
    expect(evaluateCondition("schema.physicalType == 'table'", yamlParts, propertyIn(1))).toBe(false);
  });

  it("reads a custom property of the property's own schema, in either form", () => {
    expect(evaluateCondition("schema.retentionClass == 'long'", yamlParts, propertyIn(0))).toBe(true);
    expect(evaluateCondition("schema.retentionClass == 'short'", yamlParts, propertyIn(1))).toBe(true);
    expect(evaluateCondition("schema.missing == 'long'", yamlParts, propertyIn(0))).toBe(false);
  });

  it('combines a schema reference with the property\'s own values', () => {
    const context = propertyIn(0, { piiCategory: 'none' });
    expect(evaluateCondition("schema.physicalType == 'table' && piiCategory == 'none'", yamlParts, context)).toBe(true);
  });

  it('still resolves other dotted paths and plain names from root', () => {
    expect(evaluateCondition("schema.0.name == 'orders'", yamlParts, {})).toBe(true);
    expect(evaluateCondition("status == 'active'", yamlParts, propertyIn(0))).toBe(true);
  });
});
