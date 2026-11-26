import { TestProvider } from '@/tests/component/TestProvider';
import RandomizationDetails from '@pages/auth/protocols/forms/components/methodologyComponents/RandomizationDetails';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('./randomizationDetails', () => ({
  __esModule: true,
  default: () => <div data-testid="randomization-details-component" />,
}));

const insertListItemSpy = vi.fn();
const setFieldValueSpy = vi.fn();
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => ({
        methodology: {
          study_type: 'interventional',
          study_design: 'RANDOMIZED',
        },
      }),
      insertListItem: insertListItemSpy,
      setFieldValue: setFieldValueSpy,
      getInputProps: (key: string) => ({ value: '', name: key }),
    }),
  },
}));

describe('RandomizationDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <RandomizationDetails />
      </TestProvider>,
    );

  it('does not render RandomizationDetailsComponent when isRandomizedStudy returns false', () => {
    renderComponent();
    expect(screen.queryByTestId('randomization-details-component')).toBeNull();
  });
});
