import type { ReactNode } from 'react';
// implementationPlanFields.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import ImplementationPlanFields from '@pages/auth/protocols/forms/components/implementationPlanComponents';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  __esModule: true,
  default: ({
    label,
    children,
  }: {
    label?: ReactNode;
    children?: ReactNode;
  }) => (
    <div data-testid="redux-form-group-field">
      <div data-testid="redux-form-label">{label}</div>
      <div data-testid="redux-form-children">{children}</div>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/projectTimeline',
  () => ({
    __esModule: true,
    default: () => <div data-testid="project-timeline" />,
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/countryRecruiment',
  () => ({
    __esModule: true,
    default: () => <div data-testid="country-recruiment" />,
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/researchSites',
  () => ({
    __esModule: true,
    default: () => <div data-testid="research-sites" />,
  }),
);

describe('ImplementationPlanFields', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <ImplementationPlanFields />
      </TestProvider>,
    );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders title and description (translation keys)', () => {
    renderComponent();

    // Title and description use Translation mocked to return keys
    expect(
      screen.getByText('protocols.steps.implementationPlan.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('protocols.steps.implementationPlan.desc'),
    ).toBeInTheDocument();
  });

  it('renders child sections: ProjectTimeline, CountryRecruiment, ResearchSites', () => {
    renderComponent();

    expect(screen.getByTestId('project-timeline')).toBeInTheDocument();
    expect(screen.getByTestId('country-recruiment')).toBeInTheDocument();
    expect(screen.getByTestId('research-sites')).toBeInTheDocument();
  });

  it('renders Mantine container and divider elements', () => {
    const { container } = renderComponent();

    // Mantine renders container and divider classes; check for their existence
    expect(
      container.querySelector('.mantine-Container-root'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('.mantine-Divider-root'),
    ).toBeInTheDocument();
  });
});
