import { MemoryRouter } from 'react-router-dom';
import PreAuthLayout from '@/layouts/preauth/preauth.layout';
import * as brandingSlice from '@/redux/slices/branding.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
// === MOCK REACT-REDUX ===
const mockDispatch = vi.fn();
vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...(actual as object),
    useDispatch: () => mockDispatch,
    useSelector: (
      fn: (arg0: {
        branding: {
          loading: boolean;
          brandingData: {
            logo_first: string;
            logo_second: string;
            portal_name: string;
          };
        };
      }) => any,
    ) =>
      fn({
        branding: {
          loading: false,
          brandingData: {
            logo_first: 'logo1.png',
            logo_second: 'logo2.png',
            portal_name: 'Test Portal',
          },
        },
      }),
  };
});

// === MOCK Mantine Theme ===
vi.mock('@mantine/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...(actual as object),
    useMantineTheme: () => ({
      radius: { xl: 10 },
      shadows: { md: 'rgba(0,0,0,0.1)' },
    }),
  };
});

// === MOCK PreauthFooter ===
vi.mock('@/layouts/preauth/preauth.footer', () => ({
  default: () => <div>MockPreauthFooter</div>,
}));

// === MOCK React Router ===
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...(actual as object),
    Outlet: () => <div>MockOutlet</div>,
    Link: ({ children }: any) => <div>{children}</div>,
  };
});

// === TESTS ===
describe('PreAuthLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock the fetchBrandingData thunk
    (
      vi.spyOn(brandingSlice, 'fetchBrandingData') as unknown as Mock
    ).mockReturnValue({
      type: 'FETCH_BRANDING_DATA',
    } as any);
  });

  test('renders logos when branding data is loaded', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PreAuthLayout />
        </MemoryRouter>
      </TestProvider>,
    );
    // The header and the footer both show the logos
    for (const logo of screen.getAllByAltText('App first logo')) {
      expect(logo).toHaveAttribute('src', 'logo1.png');
    }
    for (const logo of screen.getAllByAltText('App second logo')) {
      expect(logo).toHaveAttribute('src', 'logo2.png');
    }
  });
  test('renders  portal name when branding data is loaded', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PreAuthLayout />
        </MemoryRouter>
      </TestProvider>,
    );
    expect(screen.getAllByText('Test Portal').length).toBeGreaterThan(0);
  });
  test('renders Outlet when branding data is loaded', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PreAuthLayout />
        </MemoryRouter>
      </TestProvider>,
    );
    expect(screen.getByText('MockOutlet')).toBeInTheDocument();
  });
  test('renders footer when branding data is loaded', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PreAuthLayout />
        </MemoryRouter>
      </TestProvider>,
    );
    expect(screen.getByText('MockPreauthFooter')).toBeInTheDocument();

    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'FETCH_BRANDING_DATA' }),
    );
  });
});
