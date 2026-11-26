// ProjectTimeline.test.tsx
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock the child components
vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/RecruitmentStatus',
  () => ({
    __esModule: true,
    default: () => <div data-testid="recruitment-status" />,
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/anticipatedFields',
  () => ({
    __esModule: true,
    default: () => <div data-testid="anticipated-fields" />,
  }),
);

// Import component AFTER mocks
import { TestProvider } from '@/tests/component/TestProvider';
import ProjectTimeline from '@pages/auth/protocols/forms/components/implementationPlanComponents/projectTimeline';

describe('ProjectTimeline', () => {
  it('renders AnticipatedFields and RecruitmentStatus components', () => {
    render(
      <TestProvider>
        <ProjectTimeline />
      </TestProvider>,
    );

    expect(screen.getByTestId('anticipated-fields')).toBeInTheDocument();
    expect(screen.getByTestId('recruitment-status')).toBeInTheDocument();
  });
});
