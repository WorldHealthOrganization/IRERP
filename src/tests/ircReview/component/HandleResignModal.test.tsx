import { TestProvider } from '@/tests/component/TestProvider';
import { rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import { handleResignModalOpen } from '@pages/auth/ircReview/components/HandleResignModal';
import ResignForm from '@pages/auth/ircReview/components/ResignModal';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom'; // <-- import MemoryRouter
import { describe, expect, it, vi } from 'vitest';

// Mock the modals.open method
vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
  },
}));

describe('handleResignModalOpen', () => {
  it('should call modals.open with correct configuration', () => {
    const testId = '123';

    handleResignModalOpen(testId);

    expect(modals.open).toHaveBeenCalledTimes(1);

    const callArg = (modals.open as any).mock.calls[0][0];

    expect(callArg.centered).toBe(true);
    expect(callArg.modalId).toBe('resignModal');
    expect(callArg.withCloseButton).toBe(false);
    expect(callArg.padding).toBe(rem(0));

    // Wrap the children render inside MemoryRouter to provide routing context
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { getByText } = render(
      <TestProvider>
        <MemoryRouter>{callArg.children}</MemoryRouter>
      </TestProvider>,
    );

    expect(callArg.children.type).toBe(ResignForm);

    expect(callArg.children.props).toMatchObject({
      id: `${testId}/resign/`,
      mode: 'edit',
      submitMethod: 'post',
      disableGet: true,
    });
  });
});
