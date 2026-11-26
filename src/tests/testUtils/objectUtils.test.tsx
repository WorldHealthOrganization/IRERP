import {
  clearObject,
  deepCompareObj,
  deepCopy,
  isEmpty,
  isEveryNull,
  isSomeNull,
  omit,
} from '@utils/objectUtils';

describe('object.utils', () => {
  describe('clearObject', () => {
    test('removes null, undefined, empty string, and NaN', () => {
      const input = {
        a: null,
        b: undefined,
        c: '',
        d: NaN,
        e: 'value',
        f: 0,
      };
      const result = clearObject(input);
      expect(result).toEqual({ e: 'value', f: 0 });
    });

    test('removes empty arrays when option is enabled', () => {
      const input = {
        a: [],
        b: [1],
        c: 'test',
      };
      const result = clearObject(input, { removeEmptyArray: true });
      expect(result).toEqual({ b: [1], c: 'test' });
    });
  });

  describe('isSomeNull', () => {
    test('returns true if some values are falsy', () => {
      const input = { a: 1, b: null };
      expect(isSomeNull(input)).toBe(true);
    });

    test('returns false if all values are truthy', () => {
      const input = { a: '1', b: 2 };
      expect(isSomeNull(input)).toBe(false);
    });
  });

  describe('isEveryNull', () => {
    test('returns true if all values are falsy', () => {
      const input = { a: null, b: '', c: undefined, d: 0 };
      expect(isEveryNull(input)).toBe(true);
    });

    test('returns false if any value is truthy', () => {
      const input = { a: null, b: 'non-null' };
      expect(isEveryNull(input)).toBe(false);
    });
  });

  describe('isEmpty', () => {
    test('returns true for empty object', () => {
      expect(isEmpty({})).toBe(true);
    });

    test('returns false for object with keys', () => {
      expect(isEmpty({ key: 'value' })).toBe(false);
    });
  });

  describe('deepCompareObj', () => {
    test('returns true for deeply equal objects', () => {
      const obj1 = { a: 1, b: { c: 2 } };
      const obj2 = { a: 1, b: { c: 2 } };
      expect(deepCompareObj(obj1, obj2)).toBe(true);
    });

    test('returns false for unequal objects', () => {
      expect(deepCompareObj({ a: 1 }, { a: 2 })).toBe(false);
    });
  });

  describe('omit', () => {
    test('removes specified keys from object', () => {
      const input = { a: 1, b: 2, c: 3 };
      const result = omit(input, ['b', 'c']);
      expect(result).toEqual({ a: 1 });
    });
  });

  describe('deepCopy', () => {
    test('returns a deep copy of an object', () => {
      const obj = { a: 1, b: { c: 2 } };
      const copy = deepCopy(obj);
      expect(copy).toEqual(obj);
      expect(copy).not.toBe(obj); // Ensure it's not the same reference
    });
  });
});
