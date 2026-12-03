/**
 * Set or remove one custom property in a `customProperties` list, as a form field does.
 *
 * An existing entry keeps its other fields, such as `vendor`, `id` and `description`: only its
 * `value` changes. ODCS requires tools to preserve unknown `vendor` values.
 *
 * @param {Array|Object|undefined} customProperties - The current list, or the older object form
 * @param {string} propName - The custom property's name
 * @param {any} value - The new value; `undefined` removes the entry
 * @returns {Array|undefined} The new list, or `undefined` when no entry is left
 */
export function setCustomProperty(customProperties, propName, value) {
  let current;
  if (Array.isArray(customProperties)) {
    current = customProperties;
  } else if (customProperties && typeof customProperties === 'object') {
    current = Object.entries(customProperties).map(([k, v]) => ({ property: k, value: v }));
  } else {
    current = [];
  }

  if (value === undefined) {
    const remaining = current.filter((item) => item?.property !== propName);
    return remaining.length > 0 ? remaining : undefined;
  }

  const index = current.findIndex((item) => item?.property === propName);
  if (index < 0) {
    return [...current, { property: propName, value }];
  }
  const updated = [...current];
  updated[index] = { ...current[index], property: propName, value };
  return updated;
}
