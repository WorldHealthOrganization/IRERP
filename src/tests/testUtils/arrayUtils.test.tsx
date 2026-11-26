import { isEmptyArray, isNotEmptyArray } from '@utils/array.utils';

describe('array.utils', () => {
  describe('isNotEmptyArray', () => {
    test('returns true for non-empty array', () => {
      expect(isNotEmptyArray([1, 2, 3])).toBe(true);
    });

    test('returns false for empty array', () => {
      expect(isNotEmptyArray([])).toBe(false);
    });

    test('returns false for non-array inputs', () => {
      expect(isNotEmptyArray('string')).toBe(false);
      expect(isNotEmptyArray(null)).toBe(false);
      expect(isNotEmptyArray(undefined)).toBe(false);
      expect(isNotEmptyArray({})).toBe(false);
    });
  });

  describe('isEmptyArray', () => {
    test('returns true for empty array', () => {
      expect(isEmptyArray([])).toBe(true);
    });

    test('returns false for non-empty array', () => {
      expect(isEmptyArray([1])).toBe(false);
    });

    test('returns true for non-array inputs', () => {
      expect(isEmptyArray('string')).toBe(true);
      expect(isEmptyArray(null)).toBe(true);
      expect(isEmptyArray(undefined)).toBe(true);
      expect(isEmptyArray({})).toBe(true);
    });
  });
});
