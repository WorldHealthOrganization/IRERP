// useInstitutions.test.tsx
import useFetch from '@hooks/useFetch';
import { useInstitutions } from '@pages/auth/protocols/forms/components/implementationPlanComponents/hooks/useInstitution';
import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';

// Mock dependencies
const mockUseProtocolFormContext = vi.fn();

// Mock the useFetch hook
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// Mock protocol form context
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => mockUseProtocolFormContext(),
  },
}));

// Mock data
const mockInstitutionsData = {
  data: {
    data: {
      results: [
        { id: 1, name: 'Harvard University' },
        { id: 2, name: 'Stanford University' },
        { id: 3, name: 'MIT' },
        { id: 4, name: 'University of Tokyo' },
        { id: 5, name: '' }, // Should be handled as '(Unnamed)'
      ],
    },
  },
  isLoading: false,
  error: null,
};

const mockEmptyData = {
  data: {
    data: {
      results: [],
    },
  },
  isLoading: false,
  error: null,
};

const mockFormValues = {
  implementation_plan: {
    site_institutions: [
      { institution: '2' },
      { institution: '3' },
      { institution: '' },
    ],
  },
};

describe('useInstitutions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useFetch as any).mockReturnValue(mockInstitutionsData);
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => mockFormValues),
    });
  });

  describe('Basic Functionality', () => {
    test('returns institutions data and options', () => {
      const { result } = renderHook(() => useInstitutions());

      expect(result.current.institutions).toEqual(
        mockInstitutionsData.data.data.results,
      );
      expect(result.current.options).toBeDefined();
      expect(result.current.institutionsById).toBeDefined();
    });

    test('passes through useFetch result properties', () => {
      const { result } = renderHook(() => useInstitutions());

      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe(null);
      expect(result.current.data).toEqual(mockInstitutionsData.data);
    });
  });

  describe('Query Parameters', () => {
    test('uses default query parameters', () => {
      renderHook(() => useInstitutions());

      expect(useFetch).toHaveBeenCalledWith(
        '/institutions',
        'get',
        { enabled: true },
        'limit=all',
      );
    });

    test('uses custom query parameters', () => {
      const customQuery = { limit: 10, search: 'test', active: true };
      renderHook(() => useInstitutions({ query: customQuery }));

      expect(useFetch).toHaveBeenCalledWith(
        '/institutions',
        'get',
        { enabled: true },
        'limit=10&search=test&active=true',
      );
    });

    test('handles enabled parameter', () => {
      renderHook(() => useInstitutions({ enabled: false }));

      expect(useFetch).toHaveBeenCalledWith(
        '/institutions',
        'get',
        { enabled: false },
        'limit=all',
      );
    });
  });

  describe('Options Filtering', () => {
    test('includes current institution even if selected - Stanford example', () => {
      const { result } = renderHook(() => useInstitutions({ currentIndex: 0 }));

      // currentIndex: 0 corresponds to Stanford (id: 2) in the form values
      expect(result.current.options).toContainEqual({
        value: '2',
        label: 'Stanford University',
      });
    });

    test('handles empty selected institutions', () => {
      mockUseProtocolFormContext.mockReturnValue({
        getValues: vi.fn(() => ({
          implementation_plan: { site_institutions: [] },
        })),
      });

      const { result } = renderHook(() => useInstitutions());

      // All institutions should be available when none are selected
      expect(result.current.options).toHaveLength(5);
    });

    test('handles undefined currentIndex', () => {
      const { result } = renderHook(() => useInstitutions());

      // Without currentIndex, all selected institutions should be filtered out
      expect(result.current.options).toEqual([
        { value: '1', label: 'Harvard University' },
        { value: '4', label: 'University of Tokyo' },
        { value: '5', label: '(Unnamed)' },
      ]);
    });
  });

  describe('Institutions By ID Mapping', () => {
    test('creates correct institutionsById mapping', () => {
      const { result } = renderHook(() => useInstitutions());

      expect(result.current.institutionsById).toEqual({
        '1': { id: 1, name: 'Harvard University' },
        '2': { id: 2, name: 'Stanford University' },
        '3': { id: 3, name: 'MIT' },
        '4': { id: 4, name: 'University of Tokyo' },
        '5': { id: 5, name: '' },
      });
    });

    test('handles empty institutions array', () => {
      (useFetch as any).mockReturnValue(mockEmptyData);

      const { result } = renderHook(() => useInstitutions());

      expect(result.current.institutionsById).toEqual({});
    });
  });

  describe('Edge Cases', () => {
    test('handles institutions with empty names', () => {
      const { result } = renderHook(() => useInstitutions());

      const unnamedInstitution = result.current.options.find(
        (opt) => opt.value === '5',
      );
      expect(unnamedInstitution).toEqual({ value: '5', label: '(Unnamed)' });
    });

    test('handles empty form values', () => {
      mockUseProtocolFormContext.mockReturnValue({
        getValues: vi.fn(() => ({})),
      });

      const { result } = renderHook(() => useInstitutions());

      expect(result.current.options).toHaveLength(5); // All institutions available
    });

    test('handles undefined form values', () => {
      mockUseProtocolFormContext.mockReturnValue({
        getValues: vi.fn(() => undefined),
      });

      const { result } = renderHook(() => useInstitutions());

      expect(result.current.options).toHaveLength(5); // All institutions available
    });

    test('handles undefined institutions data', () => {
      (useFetch as any).mockReturnValue({ data: undefined });

      const { result } = renderHook(() => useInstitutions());

      expect(result.current.institutions).toEqual([]);
      expect(result.current.options).toEqual([]);
      expect(result.current.institutionsById).toEqual({});
    });

    test('handles null institutions in form values', () => {
      mockUseProtocolFormContext.mockReturnValue({
        getValues: vi.fn(() => ({
          implementation_plan: {
            site_institutions: [
              { institution: null },
              { institution: '1' },
              { institution: undefined },
            ],
          },
        })),
      });

      const { result } = renderHook(() => useInstitutions());

      // Should only filter out the valid institution (id: 1)
      expect(result.current.options).toEqual([
        { value: '2', label: 'Stanford University' },
        { value: '3', label: 'MIT' },
        { value: '4', label: 'University of Tokyo' },
        { value: '5', label: '(Unnamed)' },
      ]);
    });
  });

  describe('Memoization', () => {
    test('recalculates options when dependencies change', () => {
      const formValues1 = {
        implementation_plan: {
          site_institutions: [{ institution: '2' }],
        },
      };

      const formValues2 = {
        implementation_plan: {
          site_institutions: [{ institution: '2' }, { institution: '3' }],
        },
      };

      const mockGetValues = vi.fn(() => formValues1);
      mockUseProtocolFormContext.mockReturnValue({ getValues: mockGetValues });

      const { result, rerender } = renderHook(() => useInstitutions());

      const firstOptions = result.current.options;

      // Change form values
      mockGetValues.mockReturnValue(formValues2);
      rerender();

      // Options should be recalculated (different reference)
      expect(result.current.options).not.toBe(firstOptions);
    });
    test('recalculates when dependencies change', () => {
      const { result, rerender } = renderHook(
        ({ currentIndex }) => useInstitutions({ currentIndex }),
        { initialProps: { currentIndex: 0 } },
      );

      const firstOptions = result.current.options;

      // Change currentIndex
      rerender({ currentIndex: 1 });

      expect(result.current.options).not.toBe(firstOptions);
    });
  });

  describe('Query String Generation', () => {
    test('generates correct query string from object', () => {
      const complexQuery = {
        limit: 25,
        search: 'test university',
        active: true,
        type: 'research',
      };

      renderHook(() => useInstitutions({ query: complexQuery }));

      expect(useFetch).toHaveBeenCalledWith(
        '/institutions',
        'get',
        { enabled: true },
        'limit=25&search=test%20university&active=true&type=research',
      );
    });

    test('handles empty query object', () => {
      renderHook(() => useInstitutions({ query: {} }));

      expect(useFetch).toHaveBeenCalledWith(
        '/institutions',
        'get',
        { enabled: true },
        '',
      );
    });
  });
});

describe('useInstitutions searchOptions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        implementation_plan: { site_institutions: [{ institution: '' }] },
      })),
    });
  });

  test('carries the contact and location fields the warning panel reasons about', () => {
    (useFetch as any).mockReturnValue({
      data: {
        data: {
          results: [
            {
              id: 7,
              name: 'Dhulikhel Health Institute',
              acronyms: 'DHI',
              country: 'Nepal',
              state: 'Bagmati',
              city: 'Dhulikhel',
              primary_email: 'site@dhi.example.edu',
              primary_phone: '977-9800000003',
              contact_person: {
                first_name: 'Bina',
                middle_name: 'K',
                last_name: 'Adhikari',
              },
            },
          ],
        },
      },
    });

    const { result } = renderHook(() => useInstitutions({ currentIndex: 0 }));

    expect(result.current.searchOptions).toEqual([
      {
        value: '7',
        label: 'Dhulikhel Health Institute',
        keywords: 'DHI',
        country: 'Nepal',
        state: 'Bagmati',
        city: 'Dhulikhel',
        primaryEmail: 'site@dhi.example.edu',
        primaryPhone: '977-9800000003',
        contactName: 'Bina K Adhikari',
      },
    ]);
  });

  test('degrades to empty strings when the institution has no optional fields', () => {
    // The panel treats an empty field as "not supplied", which is exactly what
    // must happen for a sparsely populated record.
    (useFetch as any).mockReturnValue({
      data: { data: { results: [{ id: 8, name: 'Barebones Hospital' }] } },
    });

    const { result } = renderHook(() => useInstitutions({ currentIndex: 0 }));

    expect(result.current.searchOptions[0]).toEqual({
      value: '8',
      label: 'Barebones Hospital',
      keywords: '',
      country: '',
      state: '',
      city: '',
      primaryEmail: '',
      primaryPhone: '',
      contactName: '',
    });
  });

  test('omits an absent contact name rather than joining undefined into a string', () => {
    (useFetch as any).mockReturnValue({
      data: {
        data: {
          results: [
            {
              id: 9,
              name: 'Partial Hospital',
              contact_person: { first_name: 'Ram', last_name: '' },
            },
          ],
        },
      },
    });

    const { result } = renderHook(() => useInstitutions({ currentIndex: 0 }));

    expect(result.current.searchOptions[0].contactName).toBe('Ram');
  });

  test('leaves the dropdown options shape untouched', () => {
    // `options` is consumed directly as the select's `data`; widening it in
    // place would leak matching concerns into every dropdown consumer.
    (useFetch as any).mockReturnValue({
      data: {
        data: { results: [{ id: 7, name: 'Dhulikhel Health Institute' }] },
      },
    });

    const { result } = renderHook(() => useInstitutions({ currentIndex: 0 }));

    expect(result.current.options).toEqual([
      { value: '7', label: 'Dhulikhel Health Institute' },
    ]);
  });

  test('covers the same selections as the dropdown options', () => {
    (useFetch as any).mockReturnValue(mockInstitutionsData);

    const { result } = renderHook(() => useInstitutions({ currentIndex: 0 }));

    expect(result.current.searchOptions.map((option) => option.value)).toEqual(
      result.current.options.map((option) => option.value),
    );
  });
});
