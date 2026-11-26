import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, it, vi, type Mock } from 'vitest';

// Mock Redux and Mantine Modal
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useDispatch: () => vi.fn(),
    useSelector: vi.fn(),
  };
});

vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

// Mock utility
vi.mock('@utils/normalizeSnakeCase', () => ({
  __esModule: true,
  default: (val: string) => `normalized_${val}`,
}));

// Mock FormElements
vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: (props: any) => (
    <textarea
      data-testid="irc-feedback-textarea"
      value={props.value}
      onChange={props.onChange}
      onBlur={props.onBlur}
    />
  ),
}));

import {
  removeFixedFollowUpFields,
  setFixedFollowUpFields,
  updateFollowUp,
  updatePendingField,
} from '@/redux/slices/followup.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import MarkasFixedModal from '@pages/auth/ircRegister/components/Markasfixed';
import { useSelector } from 'react-redux';
import type { ComponentProps } from 'react';

vi.mock('@/redux/slices/followup.slice', async () => {
  const actual = await vi.importActual<
    typeof import('@/redux/slices/followup.slice')
  >('@/redux/slices/followup.slice');
  return {
    ...actual,
    updatePendingField: vi.fn(),
    setFixedFollowUpFields: vi.fn(),
    removeFixedFollowUpFields: vi.fn(),
    updateFollowUp: vi.fn(),
  };
});

describe('MarkasFixedModal', () => {
  const mockSelector = useSelector as unknown as Mock;

  beforeEach(() => {
    vi.clearAllMocks();
    mockSelector.mockImplementation((selectorFn: any) =>
      selectorFn({
        followup: {
          followUps: [
            {
              id: 'f1',
              temp_status: 'fixed',
              irc_feedback: 'Existing feedback',
              section: 'test_section',
            },
          ],
        },
      }),
    );
  });

  it('renders with followUpField prop and handles update', () => {
    const followUp = {
      id: 'f1',
      status: 'fixed',
      irc_feedback: 'Initial Feedback',
      field_title: 'Test Field Title',
    } as unknown as ComponentProps<typeof MarkasFixedModal>['followUp'];

    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <MarkasFixedModal followUp={followUp} />
        </MantineProvider>
      </TestProvider>,
    );

    expect(screen.getByText('Test Field Title')).toBeInTheDocument();
    const textarea = screen.getByTestId('irc-feedback-textarea');
    fireEvent.change(textarea, { target: { value: 'Updated feedback' } });
    fireEvent.blur(textarea);

    expect(updatePendingField).toHaveBeenCalledWith({
      id: 'f1',
      irc_feedback: 'Updated feedback',
    });
  });

  it('handles mark as fixed for followUpField', () => {
    const followUp = {
      id: 'f1',
      status: 'pending',
      irc_feedback: '',
    } as unknown as ComponentProps<typeof MarkasFixedModal>['followUp'];

    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <MarkasFixedModal followUp={followUp} />
        </MantineProvider>
      </TestProvider>,
    );
    const markBtn = screen.getByText('Mark as fixed');
    fireEvent.click(markBtn);

    expect(updatePendingField).toHaveBeenCalled();
    expect(setFixedFollowUpFields).toHaveBeenCalled();
    expect(modals.close).toHaveBeenCalledWith('mark-as-fixed');
  });

  it('handles unmark as fixed', () => {
    const followUp = {
      id: 'f1',
      status: 'fixed',
      irc_feedback: 'Old feedback',
    } as unknown as ComponentProps<typeof MarkasFixedModal>['followUp'];

    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <MarkasFixedModal followUp={followUp} />
        </MantineProvider>
      </TestProvider>,
    );
    fireEvent.click(screen.getByText('Unmark'));

    expect(updatePendingField).toHaveBeenCalledWith({
      id: 'f1',
      irc_feedback: '',
      status: 'pending',
    });
    expect(removeFixedFollowUpFields).toHaveBeenCalledWith('f1');
    expect(modals.close).toHaveBeenCalledWith('mark-as-fixed');
  });

  it('handles sectionFollowUps when followUp is not provided', () => {
    const sectionFollowUps = [
      { id: 'f2', follow_up: 'main1', status: 'pending', irc_feedback: '' },
    ] as unknown as ComponentProps<typeof MarkasFixedModal>['sectionFollowUps'];

    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <MarkasFixedModal sectionFollowUps={sectionFollowUps} />
        </MantineProvider>
      </TestProvider>,
    );
    fireEvent.click(screen.getByText('Mark as fixed'));

    expect(updatePendingField).toHaveBeenCalledWith({
      id: 'f2',
      status: 'fixed',
    });
    expect(setFixedFollowUpFields).toHaveBeenCalled();
    expect(updateFollowUp).toHaveBeenCalledWith({
      id: 'main1',
      irc_feedback: '',
      temp_status: 'fixed',
    });
  });
});
