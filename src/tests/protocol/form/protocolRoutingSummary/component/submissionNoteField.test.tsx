// SubmissionNoteField.test.tsx - Fixed version
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import SubmissionNoteField from '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents/SubmissionNoteField';

// Mock dependencies - FIXED: Include Provider in react-redux mock
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
  };
});

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'protocols.steps.protocolRoutingSummary.inputs.submissionNote.label':
          'Submission Note',
        'protocols.steps.protocolRoutingSummary.inputs.submissionNote.placeholder':
          'Enter your submission note here...',
      };
      return translations[key] || key;
    },
  }),
}));

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: {
    useProtocolFormContext: vi.fn(),
  },
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid="form-field">
      <div data-testid="field-label">{props.label}</div>
      <div data-testid="field-placeholder">{props.placeholder}</div>
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      <div data-testid="field-max-rows">{props.maxRows}</div>
      <div data-testid="field-redux-state">
        {JSON.stringify(props.reduxState)}
      </div>
    </div>
  ),
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('SubmissionNoteField', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default mocks
    mockUseSelector.mockReturnValue({
      form: {
        routing: {
          submission_note: 'Test submission note',
        },
      },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getInputProps: vi.fn(() => ({
        value: 'current value',
        onChange: vi.fn(),
      })),
    });
  });

  const renderComponent = () => {
    return render(
      <TestProvider>
        <SubmissionNoteField />
      </TestProvider>,
    );
  };

  test('renders without crashing', () => {
    renderComponent();
    expect(screen.getByTestId('form-field')).toBeInTheDocument();
  });

  test('displays correct label translation', () => {
    renderComponent();
    expect(screen.getByTestId('field-label')).toHaveTextContent(
      'Submission Note',
    );
  });

  test('displays correct placeholder translation', () => {
    renderComponent();
    expect(screen.getByTestId('field-placeholder')).toHaveTextContent(
      'Enter your submission note here...',
    );
  });

  test('has correct field ID', () => {
    renderComponent();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'routing.submission_note',
    );
  });

  test('has correct field reference', () => {
    renderComponent();
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'routing.submission_note',
    );
  });

  test('has correct field type as textarea', () => {
    renderComponent();
    expect(screen.getByTestId('field-type')).toHaveTextContent('textarea');
  });

  test('has correct max rows configuration', () => {
    renderComponent();
    expect(screen.getByTestId('field-max-rows')).toHaveTextContent('6');
  });

  test('passes redux state correctly', () => {
    renderComponent();
    expect(screen.getByTestId('field-redux-state')).toHaveTextContent(
      'Test submission note',
    );
  });

  test('uses useSelector with correct selector', () => {
    renderComponent();
    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('uses form context correctly', () => {
    renderComponent();
    expect(mockUseProtocolFormContext).toHaveBeenCalled();
  });

  test('calls getInputProps with correct field name', () => {
    renderComponent();
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'routing.submission_note',
    );
  });
});
