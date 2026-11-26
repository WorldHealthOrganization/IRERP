import { TestProvider } from '@/tests/component/TestProvider';
import MeetingAgendaPage from '@pages/auth/meetings/meetingAgenda';
import MeetingDetailsActions from '@pages/auth/meetings/meetingDetails/components/meetingDetailsActions';
import useFetch from '@hooks/useFetch';
import { useForm } from '@mantine/form';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

vi.mock('@hooks/useFetch', () => ({ default: vi.fn() }));
const rolePermission = vi.hoisted(() => ({ role: 'secretary' }));
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    role: rolePermission.role,
    isSuperAdmin: false,
    checkPermission: (roles: string[]) => roles.includes(rolePermission.role),
  }),
}));
vi.mock('@pages/auth/meetings/components/meetingDocumentEditor', () => ({
  default: ({ title }: { title: string }) => (
    <div data-testid="document-editor">{title}</div>
  ),
}));
vi.mock(
  '@pages/auth/meetings/meetingDetails/components/meetingDetailsHeader',
  () => ({ default: () => <div /> }),
);

const confirmMutation = { mutate: vi.fn(), isPending: false };

function mockMeeting(meeting: Record<string, unknown>) {
  vi.mocked(useFetch).mockImplementation(((_url: string, method: string) =>
    method === 'get'
      ? {
          data: {
            data: {
              id: 7,
              title: 'Board',
              status: 'draft',
              protocols: [],
              guests: [],
              ...meeting,
            },
          },
          isLoading: false,
          isError: false,
        }
      : confirmMutation) as never);
}

function renderAgenda() {
  return render(
    <TestProvider>
      <MemoryRouter initialEntries={['/auth/meeting/3/agenda/7']}>
        <Routes>
          <Route
            path="/auth/meeting/:id/agenda/:meetingId"
            element={<MeetingAgendaPage />}
          />
          <Route
            path="/auth/meeting/:id/view/:meetingId"
            element={<div data-testid="meeting-view" />}
          />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Meeting agenda page', () => {
  beforeEach(() => vi.clearAllMocks());

  test('a new draft asks to draft the agenda before it can be scheduled', () => {
    mockMeeting({});
    renderAgenda();
    expect(screen.queryByTestId('confirm-schedule-button')).toBeNull();
    fireEvent.click(screen.getByTestId('draft-agenda-button'));
    expect(screen.getByTestId('document-editor')).toBeTruthy();
  });

  test('a member who is not a secretary is sent to the read-only meeting view', () => {
    rolePermission.role = 'member';
    mockMeeting({});
    renderAgenda();
    expect(screen.getByTestId('meeting-view')).toBeTruthy();
    expect(screen.queryByTestId('draft-agenda-button')).toBeNull();
    rolePermission.role = 'secretary';
  });

  test('once the agenda is saved the meeting can be scheduled', () => {
    mockMeeting({ agenda_saved_at: '2026-10-13T10:00:00Z' });
    renderAgenda();
    expect(screen.getByTestId('document-editor')).toBeTruthy();
    const button = screen.getByTestId('confirm-schedule-button');
    expect(button.textContent).toContain('Schedule the meeting');
    expect(button).not.toBeDisabled();
  });

  test('an edited scheduled meeting is confirmed as a reschedule', () => {
    mockMeeting({
      status: 'scheduled',
      has_unconfirmed_changes: true,
      agenda_saved_at: '2026-10-13T10:00:00Z',
    });
    renderAgenda();
    expect(screen.getByText('Changes not yet sent')).toBeTruthy();
    expect(screen.getByTestId('confirm-schedule-button').textContent).toContain(
      'Confirm reschedule',
    );
  });

  test('new details need the agenda saved again before confirming', () => {
    mockMeeting({
      status: 'scheduled',
      has_unconfirmed_changes: true,
      agenda_saved_at: '2026-10-13T10:00:00Z',
      pending_changes: { fields: { meeting_date: '2026-10-30' } },
    });
    renderAgenda();
    expect(screen.getByText('New details')).toBeTruthy();
    expect(screen.getByText('Discard changes')).toBeTruthy();
    expect(screen.queryByTestId('confirm-schedule-button')).toBeNull();
  });

  test('a scheduled meeting without changes has nothing to confirm', () => {
    mockMeeting({
      status: 'scheduled',
      agenda_saved_at: '2026-10-13T10:00:00Z',
    });
    renderAgenda();
    expect(screen.queryByTestId('confirm-schedule-button')).toBeNull();
  });
});

function Actions(props: {
  hasOutcome: boolean;
  canComplete: boolean;
  meetingDate?: string;
}) {
  const form = useForm({
    initialValues: { protocols: [], visit_document: [] },
  });
  return (
    <MeetingDetailsActions
      form={form as never}
      isSubmitting={false}
      isCompleting={false}
      onSubmit={vi.fn()}
      onComplete={vi.fn()}
      onCancel={vi.fn()}
      {...props}
    />
  );
}

describe('Meeting completion actions', () => {
  test('decisions are saved before the meeting can be completed', () => {
    render(
      <TestProvider>
        <Actions hasOutcome={false} canComplete={false} />
      </TestProvider>,
    );
    expect(screen.getByTestId('save-outcome-button').textContent).toBe('Save');
    expect(screen.queryByTestId('complete-meeting-button')).toBeNull();
  });

  test('complete is enabled once decisions and minutes are saved', () => {
    render(
      <TestProvider>
        <Actions hasOutcome canComplete />
      </TestProvider>,
    );
    expect(screen.getByTestId('complete-meeting-button')).not.toBeDisabled();
  });

  test('complete stays disabled until the minutes are saved', () => {
    render(
      <TestProvider>
        <Actions hasOutcome canComplete={false} />
      </TestProvider>,
    );
    expect(screen.getByTestId('complete-meeting-button')).toBeDisabled();
  });

  test('complete stays disabled before the meeting date', () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    render(
      <TestProvider>
        <Actions hasOutcome canComplete meetingDate={tomorrow} />
      </TestProvider>,
    );
    expect(screen.getByTestId('complete-meeting-button')).toBeDisabled();
  });
});
