import followupReducer from '@/redux/slices/followup.slice';
import ircReducer from '@/redux/slices/irc.slice';
import queryClient from '@libs/queryClient';
import { MantineProvider } from '@mantine/core';
import { useForm } from '@mantine/form';
import IrcAccreationDetails from '@pages/auth/ircRegister/IrcDetails/ircAccreditationDetails';
import { configureStore } from '@reduxjs/toolkit';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type AccreditationForm = ComponentProps<typeof IrcAccreationDetails>['form'];
// Partial store state for the test
type TestState = {
  followup: ReturnType<typeof followupReducer>;
  irc: ReturnType<typeof ircReducer>;
};

// Variable to hold current mock return value for useParams
let mockUseParamsReturn = { type: 'edit' };

// Mock react-router-dom module with manual useParams mock
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => mockUseParamsReturn,
  };
});

// Mock updatePendingField action
vi.mock('@/redux/slices/followup.slice', async (importActual) => {
  const actual =
    await importActual<typeof import('@/redux/slices/followup.slice')>();
  return {
    ...actual,
    updatePendingField: vi.fn(),
  };
});

describe('IrcAccreationDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the mockUseParamsReturn before each test
    mockUseParamsReturn = { type: 'edit' };
  });

  // Were commented out and no longer match the component; rewrite them.
  it.todo('renders section and accreditation field in follow-up mode');
  it.todo('disables add button when limit reached in follow-up mode');
  it.todo('adds a new agency field when Add Agency is clicked');

  it('does not render fields if not accredited and not follow-up', () => {
    // Change the useParams return to simulate view mode
    mockUseParamsReturn = { type: 'view' };

    const store = configureStore({
      reducer: { followup: followupReducer, irc: ircReducer },
      preloadedState: {
        followup: { pendingFields: [] },
      } as unknown as TestState,
    });

    const Wrapper = () => {
      const form = useForm({
        initialValues: {
          is_accredited: false,
          accrediations: [],
        },
      });

      return (
        <IrcAccreationDetails form={form as unknown as AccreditationForm} />
      );
    };

    render(
      <MantineProvider>
        <QueryClientProvider client={queryClient}>
          <Provider store={store}>
            <MemoryRouter>
              <Wrapper />
            </MemoryRouter>
          </Provider>
        </QueryClientProvider>
      </MantineProvider>,
    );

    expect(screen.queryByText('Add Agency')).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('XYZ')).not.toBeInTheDocument();
  });
});
