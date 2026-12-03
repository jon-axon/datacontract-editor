import { describe, it, expect } from 'vitest';
import { setCustomProperty } from './customProperties.js';

describe('setCustomProperty', () => {
  it('keeps the vendor and other fields of an entry whose value changes', () => {
    const list = [
      { property: 'retention', value: 30, vendor: 'acme', description: 'Days kept' },
      { property: 'owner', value: 'sales' },
    ];
    expect(setCustomProperty(list, 'retention', 90)).toEqual([
      { property: 'retention', value: 90, vendor: 'acme', description: 'Days kept' },
      { property: 'owner', value: 'sales' },
    ]);
  });

  it('does not change the list it was given', () => {
    const list = [{ property: 'retention', value: 30, vendor: 'acme' }];
    setCustomProperty(list, 'retention', 90);
    expect(list).toEqual([{ property: 'retention', value: 30, vendor: 'acme' }]);
  });

  it('adds a new entry at the end', () => {
    expect(setCustomProperty([{ property: 'owner', value: 'sales' }], 'retention', 30)).toEqual([
      { property: 'owner', value: 'sales' },
      { property: 'retention', value: 30 },
    ]);
    expect(setCustomProperty(undefined, 'retention', 30)).toEqual([{ property: 'retention', value: 30 }]);
  });

  it('removes an entry when the value is undefined, leaving undefined when none is left', () => {
    const list = [
      { property: 'retention', value: 30, vendor: 'acme' },
      { property: 'owner', value: 'sales' },
    ];
    expect(setCustomProperty(list, 'retention', undefined)).toEqual([{ property: 'owner', value: 'sales' }]);
    expect(setCustomProperty([{ property: 'owner', value: 'sales' }], 'owner', undefined)).toBeUndefined();
  });

  it('converts the older object form to a list', () => {
    expect(setCustomProperty({ owner: 'sales' }, 'retention', 30)).toEqual([
      { property: 'owner', value: 'sales' },
      { property: 'retention', value: 30 },
    ]);
  });
});
