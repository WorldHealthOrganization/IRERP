import ircReducer from '@/redux/slices/irc.slice';
import StartRenewalButton from '@components/IRC/startRenewalButton';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(() => ({
    mutate: vi.fn(),
  })),
}));

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

const mockedNavigate = useNavigate as unknown as Mock;

const renderWithStore = (
  myActiveIrc: any = { id: '123', under_renewal: false },
  props = {},
) => {
  const store = configureStore({
    reducer: { irc: ircReducer },
    preloadedState: {
      irc: {
        myActiveIrc,
      },
    } as unknown as { irc: ReturnType<typeof ircReducer> },
  });

  return render(
    <TestProvider>
      <Provider store={store}>
        <MemoryRouter>
          <StartRenewalButton {...props} />
        </MemoryRouter>
      </Provider>
    </TestProvider>,
  );
};

describe('<StartRenewalButton />', () => {
  beforeEach(() => {
    mockedNavigate.mockReturnValue(vi.fn());
  });

  it('renders with default title', () => {
    renderWithStore();
    expect(screen.getByText('Start Renewal')).toBeInTheDocument();
  });

  it('renders with custom title', () => {
    renderWithStore(undefined, { title: 'Begin Now' });
    expect(screen.getByText('Begin Now')).toBeInTheDocument();
  });

  it('calls mutate on click', async () => {
    const mockMutate = vi.fn();
    const useFetch = (await import('@hooks/useFetch')).default as any;
    useFetch.mockReturnValue({ mutate: mockMutate });

    renderWithStore();
    await userEvent.click(screen.getByTestId('start-renewal-btn'));
    expect(mockMutate).toHaveBeenCalledWith({ irc: '123' });
  });

  //  test('navigates on success if isOutsideOfIrcSummary is true', async () => {
  //   // Make mutate call trigger the onSuccess logic
  //   const useFetch = (await import('@hooks/useFetch')).default as any;
  //   useFetch.mockReturnValue({
  //     mutate: (_: any) =>
  //       _?.onSuccess && _?.onSuccess(), // Simulate success
  //   });

  //   renderWithStore({ isOutsideOfIrcSummary: true });

  //   const button = screen.getByTestId('start-renewal-btn');
  //   await userEvent.click(button);

  //   expect(mockNavigate).toHaveBeenCalledWith('/auth/irc/123');
  // });
});
