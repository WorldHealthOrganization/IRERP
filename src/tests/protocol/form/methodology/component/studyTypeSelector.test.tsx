import { TestProvider } from '@/tests/component/TestProvider';
import StudyTypeSelector from '@pages/auth/protocols/forms/components/methodologyComponents/studyTypeSelector';
import { render, screen } from '@testing-library/react';

describe('study type selector', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <StudyTypeSelector />
      </TestProvider>,
    );
  test('renders study type selector', () => {
    renderComponent();
    expect(screen.getByTestId('study-type-selector')).toBeInTheDocument();
  });
});
