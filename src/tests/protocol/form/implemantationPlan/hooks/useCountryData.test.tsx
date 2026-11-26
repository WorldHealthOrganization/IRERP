// useCountryData.test.tsx
import useFetch from '@hooks/useFetch';
import { useCountryData } from '@pages/auth/protocols/forms/components/implementationPlanComponents/hooks/useCountryData';
import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
// import { useCountryData } from '@hooks/useCountryData';

// Mock the useFetch hook
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// Mock data for testing
const mockCountriesData = {
  data: {
    data: {
      results: [
        { id: 1, name: 'United States', code: 'US' },
        { id: 2, name: 'Canada', code: 'CA' },
        { id: 3, name: 'United Kingdom', code: 'GB' },
        { id: 4, name: 'Australia', code: 'AU' },
        { id: 5, name: '', code: 'XX' }, // Should be filtered out
        { id: null, name: 'Invalid Country', code: 'YY' }, // Should be filtered out
      ],
    },
  },
};

const mockEmptyData = {
  data: {
    data: {
      results: [],
    },
  },
};

const mockUndefinedData = {
  data: undefined,
};

describe('useCountryData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Country Options', () => {
    test('returns sorted and filtered country options', () => {
      (useFetch as any).mockReturnValue(mockCountriesData);

      const { result } = renderHook(() => useCountryData());

      expect(result.current.countryOptions).toEqual([
        { value: '4', label: 'Australia' }, // A
        { value: '2', label: 'Canada' }, // C
        { value: '3', label: 'United Kingdom' }, // U
        { value: '1', label: 'United States' }, // U
        // Empty name and null id countries should be filtered out
      ]);
    });

    test('filters out countries with empty values', () => {
      (useFetch as any).mockReturnValue(mockCountriesData);

      const { result } = renderHook(() => useCountryData());

      // Should not include countries with empty names or null ids
      expect(result.current.countryOptions).not.toContainEqual(
        expect.objectContaining({ value: '', label: '' }),
      );
      expect(result.current.countryOptions).not.toContainEqual(
        expect.objectContaining({ value: '', label: 'Invalid Country' }),
      );
    });

    test('handles empty country data', () => {
      (useFetch as any).mockReturnValue(mockEmptyData);

      const { result } = renderHook(() => useCountryData());

      expect(result.current.countryOptions).toEqual([]);
      expect(result.current.countries).toEqual([]);
    });

    test('handles undefined data', () => {
      (useFetch as any).mockReturnValue(mockUndefinedData);

      const { result } = renderHook(() => useCountryData());

      expect(result.current.countryOptions).toEqual([]);
      expect(result.current.countries).toEqual([]);
    });
  });

  describe('Country Lookup Functions', () => {
    beforeEach(() => {
      (useFetch as any).mockReturnValue(mockCountriesData);
    });

    test('getCountryIdByCode returns correct id for valid code', () => {
      const { result } = renderHook(() => useCountryData());

      expect(result.current.getCountryIdByCode('US')).toBe(1);
      expect(result.current.getCountryIdByCode('CA')).toBe(2);
      expect(result.current.getCountryIdByCode('GB')).toBe(3);
    });

    test('getCountryIdByCode returns undefined for invalid code', () => {
      const { result } = renderHook(() => useCountryData());

      expect(result.current.getCountryIdByCode('INVALID')).toBeUndefined();
      expect(result.current.getCountryIdByCode('')).toBeUndefined();
    });

    test('getCountryIdByName returns correct id for valid name', () => {
      const { result } = renderHook(() => useCountryData());

      expect(result.current.getCountryIdByName('United States')).toBe(1);
      expect(result.current.getCountryIdByName('Canada')).toBe(2);
      expect(result.current.getCountryIdByName('united states')).toBe(1);
    });

    test('getCountryNameById returns correct name for valid id', () => {
      const { result } = renderHook(() => useCountryData());

      expect(result.current.getCountryNameById(1)).toBe('United States');
      expect(result.current.getCountryNameById(2)).toBe('Canada');
      expect(result.current.getCountryNameById(3)).toBe('United Kingdom');
    });
  });

  describe('Edge Cases', () => {
    test('handles empty string names and codes', () => {
      const mockDataWithEmptyStrings = {
        data: {
          data: {
            results: [
              { id: 1, name: '', code: 'US' }, // Empty name - should be filtered
              { id: 2, name: 'Canada', code: '' }, // Empty code - should be included
              { id: 3, name: '   ', code: 'GB' }, // Whitespace name - should be filtered after trim
            ],
          },
        },
      };

      (useFetch as any).mockReturnValue(mockDataWithEmptyStrings);

      const { result } = renderHook(() => useCountryData());

      expect(result.current.countryOptions).toEqual([
        { value: '2', label: 'Canada' },
      ]);
    });

    test('handles numeric string ids', () => {
      const mockDataWithStringIds = {
        data: {
          data: {
            results: [
              { id: '1', name: 'Country One', code: 'C1' },
              { id: '2', name: 'Country Two', code: 'C2' },
            ],
          },
        },
      };

      (useFetch as any).mockReturnValue(mockDataWithStringIds);

      const { result } = renderHook(() => useCountryData());

      expect(result.current.countryOptions).toEqual([
        { value: '1', label: 'Country One' },
        { value: '2', label: 'Country Two' },
      ]);

      // Lookup functions should still work with numeric string ids
      expect(result.current.getCountryIdByCode('C1')).toBe('1');
      expect(result.current.getCountryNameById(1)).toBe('Country One');
    });
  });

  describe('Memoization', () => {
    test('memoizes country options', () => {
      (useFetch as any).mockReturnValue(mockCountriesData);

      const { result, rerender } = renderHook(() => useCountryData());

      const firstOptions = result.current.countryOptions;

      rerender();

      expect(result.current.countryOptions).toBe(firstOptions);
    });

    test('memoizes lookup functions', () => {
      (useFetch as any).mockReturnValue(mockCountriesData);

      const { result, rerender } = renderHook(() => useCountryData());

      const firstGetCountryIdByCode = result.current.getCountryIdByCode;
      const firstGetCountryIdByName = result.current.getCountryIdByName;
      const firstGetCountryNameById = result.current.getCountryNameById;

      rerender();

      expect(result.current.getCountryIdByCode).toBe(firstGetCountryIdByCode);
      expect(result.current.getCountryIdByName).toBe(firstGetCountryIdByName);
      expect(result.current.getCountryNameById).toBe(firstGetCountryNameById);
    });
  });

  describe('API Integration', () => {
    test('calls useFetch with correct parameters', () => {
      (useFetch as any).mockReturnValue(mockCountriesData);

      renderHook(() => useCountryData());

      expect(useFetch).toHaveBeenCalledWith(
        '/countries/',
        'get',
        {},
        'limit=all',
      );
    });

    test('handles loading state', () => {
      (useFetch as any).mockReturnValue({ data: null });

      const { result } = renderHook(() => useCountryData());

      expect(result.current.countries).toEqual([]);
      expect(result.current.countryOptions).toEqual([]);
    });
  });
});
