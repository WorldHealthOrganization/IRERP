import { updateFollowUpError } from '@/redux/slices/followup.slice';
import {
  getFollowUpZodError,
  updateFollowUpFieldError,
} from '@pages/auth/ircRegister/IrcDetails/utils/followUpMarkAsFixed.utils';
import { vi } from 'vitest';
import { ZodError } from 'zod';

// Mock dependencies
vi.mock('@/redux/slices/followup.slice', () => ({
  updateFollowUpError: vi.fn(),
}));

vi.mock('@utils/normalizeCamelCase', () => ({
  default: vi.fn((str) => str.split(/(?=[A-Z])/).join(' ')),
}));

describe('followup.utils', () => {
  const mockDispatch = vi.fn();
  const mockSectionFollowUpId = 'test-id-123';
  const mockFieldName = 'testField';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('updateFollowUpFieldError', () => {
    it('should dispatch updateFollowUpError with null when errorPayload is null', () => {
      updateFollowUpFieldError({
        fieldName: mockFieldName,
        dispatch: mockDispatch,
        SectionFollowUpId: mockSectionFollowUpId,
        errorPayload: null,
      });

      expect(mockDispatch).toHaveBeenCalledWith(
        updateFollowUpError({
          id: mockSectionFollowUpId,
          errors: {
            [mockFieldName]: null,
          },
        }),
      );
    });

    it('should dispatch updateFollowUpError with stringified ZodError when errorPayload is provided', () => {
      const mockZodError = new ZodError([
        {
          code: 'custom',
          path: [mockFieldName],
          message: 'Test error message',
        },
      ]);

      updateFollowUpFieldError({
        fieldName: mockFieldName,
        dispatch: mockDispatch,
        SectionFollowUpId: mockSectionFollowUpId,
        errorPayload: mockZodError,
      });

      expect(mockDispatch).toHaveBeenCalledWith(
        updateFollowUpError({
          id: mockSectionFollowUpId,
          errors: {
            [mockFieldName]: JSON.stringify(mockZodError),
          },
        }),
      );
    });

    it('should handle multiple field names correctly', () => {
      const fieldName = 'anotherField';
      updateFollowUpFieldError({
        fieldName,
        dispatch: mockDispatch,
        SectionFollowUpId: mockSectionFollowUpId,
        errorPayload: null,
      });

      expect(mockDispatch).toHaveBeenCalledWith(
        updateFollowUpError({
          id: mockSectionFollowUpId,
          errors: {
            [fieldName]: null,
          },
        }),
      );
    });
  });

  describe('getFollowUpZodError', () => {
    it('should return a ZodError with the correct structure', () => {
      const result = getFollowUpZodError(mockFieldName);

      expect(result).toBeInstanceOf(ZodError);
      expect(result.issues).toHaveLength(1);
      expect(result.issues[0]).toEqual({
        code: 'custom',
        path: [mockFieldName],
        message: 'test Field is Required',
      });
    });

    it('should normalize different camelCase field names correctly', () => {
      const testCases = [
        { input: 'firstName', expected: 'first Name' },
        { input: 'userAddress', expected: 'user Address' },
        { input: 'isActive', expected: 'is Active' },
      ];

      testCases.forEach(({ input, expected }) => {
        const result = getFollowUpZodError(input);
        expect(result.issues[0].message).toBe(`${expected} is Required`);
      });
    });

    it('should handle empty field name', () => {
      const result = getFollowUpZodError('');
      expect(result.issues[0].message).toBe(' is Required');
    });
  });

  describe('integration between functions', () => {
    it('should work together correctly', () => {
      const zodError = getFollowUpZodError(mockFieldName);

      updateFollowUpFieldError({
        fieldName: mockFieldName,
        dispatch: mockDispatch,
        SectionFollowUpId: mockSectionFollowUpId,
        errorPayload: zodError,
      });

      expect(mockDispatch).toHaveBeenCalledWith(
        updateFollowUpError({
          id: mockSectionFollowUpId,
          errors: {
            [mockFieldName]: JSON.stringify(zodError),
          },
        }),
      );
    });
  });
});
