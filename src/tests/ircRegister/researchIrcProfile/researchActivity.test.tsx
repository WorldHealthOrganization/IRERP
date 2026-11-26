// ResearchActivity.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import ResearchActivity from '@pages/auth/ircRegister/researchIrcProfile/researchActivity';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';
import { IRC } from '@/interface/irc.interface';

// ✅ Mock form object that mimics useForm behavior
const mockForm = {
  getValues: () => ({
    minimum_researcher_number: 10,
    is_teaching_facility: true,
  }),
  getInputProps: (name: string) => ({
    name,
    onChange: () => {},
    value: '',
  }),
} as unknown as ComponentProps<typeof ResearchActivity>['form'];
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({
      type: 'register',
    }),
  };
});

describe('ResearchActivity Component', () => {
  const renderResearchActivity = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ResearchActivity form={mockForm} irc={{} as IRC} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders research activity section', () => {
    renderResearchActivity();
    expect(screen.getByTestId('research-activity')).toBeInTheDocument();
  });

  test('renders research activity title', () => {
    renderResearchActivity();
    expect(screen.getByText('Research Activities')).toBeInTheDocument();
  });

  test('renders teaching facility switch label', () => {
    renderResearchActivity();
    expect(screen.getByText(/is a teaching facility/i)).toBeInTheDocument();
  });

  test('renders student research input if teaching facility is true', () => {
    renderResearchActivity();
    expect(
      screen.getByLabelText(/student research projects annually/i),
    ).toBeInTheDocument();
  });

  test('renders non-student research label', () => {
    renderResearchActivity();
    expect(
      screen.getByLabelText(
        /non-student research projects conducted annually/i,
      ),
    ).toBeInTheDocument();
  });

  test('renders file upload section', () => {
    const mockIrc = {
      is_new_irc: true,
      juridiction_scope: 'Test Scope',
    } as any;

    render(
      <TestProvider>
        <MemoryRouter>
          <ResearchActivity form={mockForm as any} irc={mockIrc} />
        </MemoryRouter>
      </TestProvider>,
    );
    expect(
      screen.getByText('Upload Proof of Research Completed'),
    ).toBeInTheDocument();
  });
});
