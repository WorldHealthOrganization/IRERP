import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import IrcResearchFaculty from '@pages/auth/ircRegister/researchIrcProfile/ircResearchFaculty';

// Mock Translation component
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));
vi.mock('react-i18next', () => ({
  __esModule: true,
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { changeLanguage: vi.fn(), language: 'en' },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
  I18nextProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

// Mock FormGenerator component
vi.mock(
  '@pages/auth/ircRegister/components/FormGeneratorWithIrcEditWrapper',
  () => ({
    default: ({ fields }: { fields: any }) => (
      <div data-testid="form-generator">
        {fields[0].fields.map((field: any) => (
          <div key={field.id} data-testid="field">
            <label>{field.label}</label>
            <small>{field.helperText}</small>
          </div>
        ))}
      </div>
    ),
  }),
);

describe('IrcResearchFaculty Component', () => {
  const mockForm = {
    getValues: vi.fn(),
    setValues: vi.fn(),
    setFieldValue: vi.fn(),
    resetDirty: vi.fn(),
  };

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <IrcResearchFaculty form={mockForm as any} />
        </MemoryRouter>
      </TestProvider>,
    );
  screen.debug();

  test('renders the section title', () => {
    renderComponent();
    expect(
      screen.getByText(
        'completeIrcRegister.steps.facultyResearchResources.title',
      ),
    ).toBeInTheDocument();
  });

  test('renders all form field labels and helper texts', () => {
    renderComponent();

    const expectedLabels = [
      'completeIrcRegister.steps.facultyResearchResources.facultyInvolved',
      'completeIrcRegister.steps.facultyResearchResources.facultyTrained',
      'completeIrcRegister.steps.facultyResearchResources.facultyWithPhDs',
      'completeIrcRegister.steps.facultyResearchResources.annualResearchBudget',
    ];

    const expectedHelpers = [
      'Enter the estimated number of faculty actively conducting research.',
      'Provide an estimate of faculty members who have completed research ethics training.',
      'Include an estimate of all faculty members with a doctoral degree.',
      'Provide the estimated average annual research budget over the past 5 years.',
    ];

    for (const label of expectedLabels) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }

    for (const helper of expectedHelpers) {
      expect(screen.getByText(helper)).toBeInTheDocument();
    }
  });

  test('has data-testid for research-faculty', () => {
    renderComponent();
    expect(screen.getByTestId('research-faculty')).toBeInTheDocument();
  });

  test('renders mocked FormGeneratorWithIrcEditWrapper', () => {
    renderComponent();
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
    expect(screen.getAllByTestId('field').length).toBe(4);
  });
});
