import { ADDRESS_TYPES } from '@/constants/addressTypes';

describe('ADDRESS_TYPES constant', () => {
  test('should have PERMANENT and TEMPORARY keys', () => {
    expect(ADDRESS_TYPES).toHaveProperty('PERMANENT');
    expect(ADDRESS_TYPES).toHaveProperty('TEMPORARY');
  });

  test('PERMANENT should be "permanent"', () => {
    expect(ADDRESS_TYPES.PERMANENT).toBe('permanent');
  });

  test('TEMPORARY should be "temporary"', () => {
    expect(ADDRESS_TYPES.TEMPORARY).toBe('temporary');
  });

  test('should not contain any unexpected keys', () => {
    expect(Object.keys(ADDRESS_TYPES)).toEqual(['PERMANENT', 'TEMPORARY']);
  });
});
