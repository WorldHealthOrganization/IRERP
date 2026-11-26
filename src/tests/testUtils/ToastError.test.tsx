import { notifications } from '@mantine/notifications';
import toastError from '@utils/toastError';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock normalizeCamelCase to return key as-is
vi.mock('../normalizeCamelCase', () => ({
  default: (key: string) => key,
}));

// Mock notifications
vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

const mockedNotify = notifications.show as unknown as ReturnType<typeof vi.fn>;

describe('toastError', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should not show notification for undefined', () => {
    toastError(undefined);
    expect(mockedNotify).not.toHaveBeenCalled();
  });

  it('should not show notification for null', () => {
    toastError(null);
    expect(mockedNotify).not.toHaveBeenCalled();
  });

  it('should not show notification for empty object', () => {
    toastError({});
    expect(mockedNotify).not.toHaveBeenCalled();
  });

  it('should show generic error for unknown formats', () => {
    const error = {
      someKey: 123,
    };

    toastError(error as unknown as undefined);

    expect(mockedNotify).toHaveBeenCalledWith({
      title: 'Error',
      message: 'Something went wrong',
      color: 'red',
    });
  });
});
