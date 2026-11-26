import { TestProvider } from '@/tests/component/TestProvider';
import AboutYourResearchFields from '@pages/auth/protocols/forms/components/aboutYourResearchComponents';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
// Mock Translation component
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock child components
vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/aboutYourResearchTitleFields',
  () => ({
    default: () => <div data-testid="about-your-research-title-fields" />,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/proposolAbstractFields',
  () => ({
    default: () => <div data-testid="proposol-abstract-fields" />,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/researchDomainSelector',
  () => ({
    default: () => <div data-testid="research-domain-selector" />,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/secondaryIdentifyingNumbers',
  () => ({
    default: () => <div data-testid="secondary-identifying-numbers" />,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/introduction',
  () => ({
    default: () => <div data-testid="introduction" />,
  }),
);
describe('AboutYourResearchFields', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <AboutYourResearchFields />
      </TestProvider>,
    );
  test('renders title and description', () => {
    renderComponent();
    expect(
      screen.getByText('protocols.steps.aboutYourResearch.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('protocols.steps.aboutYourResearch.desc'),
    ).toBeInTheDocument();
  });

  test('renders all child sections', () => {
    renderComponent();
    expect(
      screen.getByTestId('about-your-research-title-fields'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('proposol-abstract-fields')).toBeInTheDocument();
    expect(screen.getByTestId('research-domain-selector')).toBeInTheDocument();
    expect(
      screen.getByTestId('secondary-identifying-numbers'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('introduction')).toBeInTheDocument();
  });

  test('renders container and divider', () => {
    const { container } = renderComponent();
    expect(
      container.querySelector('.mantine-Container-root'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('.mantine-Divider-root'),
    ).toBeInTheDocument();
  });
});
