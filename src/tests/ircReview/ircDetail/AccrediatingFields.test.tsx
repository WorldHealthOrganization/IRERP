import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { Mock, vi } from 'vitest';

// Mock useParams to return a fake ID
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '123' }),
  };
});

// Mock useIrc hook
vi.mock('@hooks/useIrc', () => ({
  __esModule: true,
  default: vi.fn(),
}));

import useIrc from '@hooks/useIrc';
import AccrediatingFields from '@pages/auth/ircReview/ircDetails/AccrediatingFields';

describe('AccrediatingFields component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders accrediting agencies when available', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {
          accreditation: [
            { id: 1, accrediting_agency_name: 'WHO', year: 2020 },
            { id: 2, accrediting_agency_name: 'UNESCO', year: 2021 },
          ],
        },
      },
    });

    render(
      <TestProvider>
        <AccrediatingFields />
      </TestProvider>,
    );

    expect(screen.getByText('Accrediting Agencies')).toBeInTheDocument();
    expect(screen.getByText('WHO, 2020')).toBeInTheDocument();
    expect(screen.getByText('UNESCO, 2021')).toBeInTheDocument();
  });

  it('renders "-" when there are no accreditation records', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: { data: { accreditation: [] } },
    });

    render(
      <TestProvider>
        <AccrediatingFields />
      </TestProvider>,
    );

    expect(screen.getByText('Accrediting Agencies')).toBeInTheDocument();
    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('renders "-" if accreditation is undefined or not an array', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: { data: {} },
    });

    render(
      <TestProvider>
        <AccrediatingFields />
      </TestProvider>,
    );

    expect(screen.getByText('-')).toBeInTheDocument();
  });
});
