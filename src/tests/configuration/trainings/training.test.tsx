import { modals } from '@mantine/modals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import { MantineProvider } from '@mantine/core';
import TrainingCertificate from '@pages/auth/settings/tranings';

// Mock Mantine modals to track calls
vi.mock('@mantine/modals', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      open: vi.fn(),
      openContextModal: vi.fn(),
      close: vi.fn(),
    },
  };
});

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('TrainingCertificate Page', () => {
  const renderTrainingCertificates = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <MantineProvider theme={theme}>
            <TrainingCertificate />
          </MantineProvider>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders the breadcrumb items', async () => {
    renderTrainingCertificates();

    expect(await screen.findByText(/Fields Settings/i)).toBeInTheDocument();
    // Shown in both the breadcrumb and the settings sidebar
    expect(screen.getAllByText(/Training Certificate/i).length).toBeGreaterThan(
      0,
    );
  });

  test('renders the list header with search and button', async () => {
    renderTrainingCertificates();

    expect(
      await screen.findByPlaceholderText(/trainingConfig.placeholderText/i),
    ).toBeInTheDocument();

    expect(
      await screen.findByText(/trainingConfig.btnText/i),
    ).toBeInTheDocument();
  });
  test('opens create training certificate modal on button click', async () => {
    renderTrainingCertificates();
    const user = userEvent.setup();

    await user.click(await screen.findByText('trainingConfig.btnText'));

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'add-certificate',
        children: expect.anything(),
      }),
    );
  });
});
