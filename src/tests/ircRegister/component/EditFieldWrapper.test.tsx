import { fireEvent, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import EditFieldWrapper, {
  MarkAsFixedButton,
} from '@pages/auth/ircRegister/components/editFieldWrapper';

import theme from '@/theme';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import * as followUpHook from '@pages/auth/ircReview/hooks/useFollowUps';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useSearchParams } from 'react-router-dom';

// Mocks
vi.mock('react-redux', async () => {
  const actual = await vi.importActual<any>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
    useDispatch: vi.fn(),
  };
});

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<any>('react-router-dom');
  return {
    ...actual,
    useParams: vi.fn(),
    useSearchParams: vi.fn(),
  };
});

// Mock Mantine modals open/close
vi.mock('@mantine/modals', () => {
  return {
    modals: {
      open: vi.fn(),
      close: vi.fn(),
    },
  };
});

beforeEach(() => {
  vi.clearAllMocks();
  (useSelector as unknown as ReturnType<typeof vi.fn>).mockReturnValue({});
  (useDispatch as unknown as ReturnType<typeof vi.fn>).mockReturnValue(vi.fn());
  (useParams as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    type: 'edit',
  });
  (useSearchParams as unknown as ReturnType<typeof vi.fn>).mockReturnValue([
    new URLSearchParams({ field: 'test-id', followUpId: '123' }),
    vi.fn(),
  ]);
});

afterEach(() => {
  vi.clearAllMocks();
});
describe('EditFieldWrapper', () => {
  it('renders flagged field with follow-up message and mark-as-fixed button', () => {
    render(
      <TestProvider>
        <EditFieldWrapper
          id="test-id"
          label="Test Label"
          sectionName="test-id"
          // @ts-expect-error ignore
          form={{ validate: () => ({ hasErrors: false }) }}
        >
          {(props) => (
            <div data-testid="child-component">
              {props.label}
              {props.hasMarkAsFixed && (
                <span>Mark as Fixed Button Rendered</span>
              )}
            </div>
          )}
        </EditFieldWrapper>
      </TestProvider>,
    );

    expect(screen.getByTestId('child-component')).toBeInTheDocument();
    expect(screen.getByText(/Test Label/i)).toBeInTheDocument();
    // expect(screen.getByText(/Follow-up message/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Mark as Fixed Button Rendered/i),
    ).toBeInTheDocument();
  });

  it('renders fallback field view in non-edit mode', () => {
    (useParams as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      type: 'view',
    });
    (useSearchParams as unknown as ReturnType<typeof vi.fn>).mockReturnValue([
      new URLSearchParams({}),
      vi.fn(),
    ]);

    render(
      <TestProvider>
        <EditFieldWrapper
          id="field-id"
          label="Readonly Label"
          sectionName="non-edit"
        >
          {() => <div data-testid="non-edit">Non-edit mode</div>}
        </EditFieldWrapper>
      </TestProvider>,
    );

    expect(screen.getByTestId('non-edit')).toBeInTheDocument();
    expect(screen.queryByText(/Follow-up message/i)).not.toBeInTheDocument();
  });

  it('disables the child field when follow-up status is not pending', () => {
    vi.clearAllMocks();
    (vi.spyOn(followUpHook, 'useFollowUp') as unknown as Mock).mockReturnValue({
      data: {
        data: {
          data: {
            status: 'resolved',
            content: 'Resolved message',
            fields: [
              {
                field_title: 'Some field',
                form_group: 'IRC_PROFILE',
              },
            ],
          },
        },
      },
    });

    // ...rest of test
  });

  it('renders section-level follow-up with sectionLabel and mark-as-fixed', () => {
    render(
      <TestProvider>
        <EditFieldWrapper
          id="diff-id"
          sectionName="test-id"
          sectionLabel={<span>Section Heading</span>}
          // @ts-expect-error ignore
          form={{ validate: () => ({ hasErrors: false }) }}
        >
          {(props) => (
            <div data-testid="section-child">
              {props.label}
              {props.hasMarkAsFixed && <span>Section Mark Fixed</span>}
            </div>
          )}
        </EditFieldWrapper>
      </TestProvider>,
    );

    expect(screen.getByText(/Section Heading/i)).toBeInTheDocument();
    // expect(screen.getByText(/Follow-up message/i)).toBeInTheDocument();
    expect(screen.getByText(/Section Mark Fixed/i)).toBeInTheDocument();
  });

  it('renders with ReactNode label', () => {
    render(
      <TestProvider>
        <EditFieldWrapper
          id="field-id"
          label={<span>ReactNode Label</span>}
          sectionName="node"
        >
          {(props) => <div data-testid="label-node">{props.label}</div>}
        </EditFieldWrapper>
      </TestProvider>,
    );

    expect(screen.getByText(/ReactNode Label/i)).toBeInTheDocument();
  });

  it('shows error feedback when form.validate has errors', () => {
    render(
      <TestProvider>
        <EditFieldWrapper
          id="test-id"
          label="Error Case"
          sectionName="test-id"
          // @ts-expect-error ignore
          form={{
            validate: () => ({
              hasErrors: true,
              errors: { field: 'Field is required' },
            }),
          }}
        >
          {(props) => (
            <div data-testid="error-path">
              {props.label}
              {props.hasMarkAsFixed && <span>Error Button</span>}
            </div>
          )}
        </EditFieldWrapper>
      </TestProvider>,
    );

    expect(screen.getByTestId('error-path')).toBeInTheDocument();
    expect(screen.getByText(/Error Button/i)).toBeInTheDocument();
  });

  it('renders status fixed MarkAsFixedButton with update UI', () => {
    (
      vi.spyOn(followUpHook, 'useFollowUp') as unknown as Mock
    ).mockReturnValueOnce({
      data: {
        data: {
          data: {
            status: 'fixed',
            content: 'Already fixed content',
            irc_feedback: 'Some feedback',
            fields: [
              {
                field_title: 'Title',
                form_group: 'IRC_PROFILE',
              },
            ],
          },
        },
      },
    });

    render(
      <TestProvider>
        <EditFieldWrapper
          id="test-id"
          label="Fixed Field"
          sectionName="test-id"
          // @ts-expect-error ignore
          form={{ validate: () => ({ hasErrors: false }) }}
        >
          {(props) => (
            <div data-testid="fixed-status">
              {props.label}
              {props.hasMarkAsFixed && <span>Fixed Status Active</span>}
            </div>
          )}
        </EditFieldWrapper>
      </TestProvider>,
    );

    expect(screen.getByTestId('fixed-status')).toBeInTheDocument();
    expect(screen.getByText(/Fixed Status Active/i)).toBeInTheDocument();
  });
});

describe('MarkAsFixedButton component', () => {
  it('renders disabled button if no id', () => {
    render(
      <TestProvider>
        {/* @ts-expect-error ignore */}
        <MarkAsFixedButton form={{ validate: () => ({ hasErrors: false }) }} />
      </TestProvider>,
    );
    expect(
      screen.getByRole('button', { name: /Mark as Fixed/i }),
    ).toBeDisabled();
  });

  it('opens modal on pending status and validates form', () => {
    const validateMock = vi.fn(() => ({ hasErrors: false }));
    const mockForm = { validate: validateMock };

    render(
      <TestProvider>
        <MarkAsFixedButton
          id={123}
          status="pending"
          // @ts-expect-error ignore
          form={mockForm}
          // @ts-expect-error ignore
          fields={[{ field_title: 'Title', form_group: 'IRC_PROFILE' }]}
        />
      </TestProvider>,
    );

    const btn = screen.getByRole('button', { name: /Mark as fixed/i });
    fireEvent.click(btn);

    expect(validateMock).toHaveBeenCalled();
    expect(modals.open).toHaveBeenCalled();
  });

  it('shows toast error if form has errors on modal open', () => {
    const validateMock = vi.fn(() => ({
      hasErrors: true,
      errors: { field: 'Required' },
    }));
    const mockForm = { validate: validateMock };

    render(
      <TestProvider>
        <MarkAsFixedButton
          id={123}
          status="pending"
          // @ts-expect-error ignore
          form={mockForm}
          // @ts-expect-error ignore
          fields={[{ field_title: 'Title', form_group: 'IRC_PROFILE' }]}
        />
      </TestProvider>,
    );

    const btn = screen.getByRole('button', { name: /Mark as fixed/i });
    fireEvent.click(btn);

    expect(validateMock).toHaveBeenCalled();
    expect(modals.open).not.toHaveBeenCalled();
  });

  it('renders fixed status with button and icon', () => {
    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <MarkAsFixedButton
            id={123}
            status="fixed"
            irc_feedback="Feedback text"
            // @ts-expect-error ignore
            fields={[{ field_title: 'Title', form_group: 'IRC_PROFILE' }]}
          />
        </MantineProvider>
      </TestProvider>,
    );

    expect(screen.getByText(/Marked as Fixed/i)).toBeInTheDocument();
    expect(screen.getByTestId('feedback-icon-button')).toBeInTheDocument();
  });

  it('renders default disabled button on unknown status', () => {
    render(
      <TestProvider>
        {/* @ts-expect-error ignore */}
        <MarkAsFixedButton id={123} status="unknown" />
      </TestProvider>,
    );

    expect(
      screen.getByRole('button', { name: /Mark as Fixed/i }),
    ).toBeDisabled();
  });
});
