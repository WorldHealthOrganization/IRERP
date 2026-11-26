import ResearchTypeFields from '@pages/auth/ircReview/researchProfile/ResearchTypeFields';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// Mock Mantine theme
vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    useMantineTheme: () => ({
      colors: { gray: ['#f8f9fa', '#e9ecef'] },
    }),
  };
});

// Mock react-router useParams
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

// Mock useIrc
vi.mock('@hooks/useIrc', () => ({
  __esModule: true,
  default: () => ({
    data: {
      data: {
        research_info: [
          {
            research_type_detail: [
              { name: 'Clinical Trial' },
              { name: 'Survey Study' },
            ],
          },
        ],
      },
    },
  }),
}));

describe('ResearchTypeFields', () => {
  it('renders badges for research types', () => {
    render(
      <TestProvider>
        <ResearchTypeFields />
      </TestProvider>,
    );

    expect(screen.getByText('Clinical Trial')).toBeInTheDocument();
    expect(screen.getByText('Survey Study')).toBeInTheDocument();

    const badges = screen.getAllByText(/(Clinical Trial|Survey Study)/);
    expect(badges.length).toBe(2);
  });
});
