import { TestProvider } from '@/tests/component/TestProvider';
import ResearchConducted from '@pages/auth/ircRegister/researchIrcProfile/researchConducted';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

// Mock useFetch
vi.mock('@hooks/useFetch', () => ({
  default: () => ({
    data: {
      data: {
        results: [
          {
            id: 1,
            name: 'Clinical Trials',
            description: 'Clinical description',
          },
          {
            id: 2,
            name: 'Behavioral Research',
            description: 'Behavioral description',
          },
        ],
      },
    },
  }),
}));

// Mock form props
const mockForm = {
  getValues: vi.fn().mockReturnValue({
    research_types: [1],
  }),
  values: {
    research_types: [1],
  },
  errors: {},
  getInputProps: vi.fn(() => ({})),
  setFieldValue: vi.fn(),
} as unknown as ComponentProps<typeof ResearchConducted>['form'];

describe('ResearchConducted Component', () => {
  const renderResearchConducted = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ResearchConducted form={mockForm} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('should render the Research Conducted title', async () => {
    renderResearchConducted();
    expect(await screen.findByTestId('research-conducted')).toBeInTheDocument();
    expect(screen.getByText(/researchConducted.title/i)).toBeInTheDocument();
  });

  test('should render all research type checkboxes', async () => {
    renderResearchConducted();
    expect(await screen.findByLabelText('Clinical Trials')).toBeInTheDocument();
    expect(screen.getByLabelText('Behavioral Research')).toBeInTheDocument();
  });

  test('should show helper text', () => {
    renderResearchConducted();
    expect(
      screen.getByText(/Select all types of research your institution/i),
    ).toBeInTheDocument();
  });
});
