import { TestProvider } from '@/tests/component/TestProvider';
import SelectMeetingCandidates from '@pages/auth/meetings/meetingForm/components/selectMeetingCandidates';
import { MeetingFormValues } from '@pages/auth/meetings/meeting.interface';
import { useForm } from '@mantine/form';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import useFetch from '@hooks/useFetch';
import downloadAuthFile from '@libs/downloadAuthFile';

vi.mock('@hooks/useFetch', () => ({ default: vi.fn() }));
vi.mock('@libs/downloadAuthFile', () => ({ default: vi.fn() }));

const candidate = (id: number, category: string, reason: string) => ({
  id,
  meeting_protocol_id: id * 10,
  protocol_num: `PN-${id}`,
  public_title: `Title ${id}`,
  status: 'under_review',
  review_type: 'full_board_review',
  category,
  reason,
  marked_by: 'Namita Sec',
  marked_on: '2026-10-01T05:00:00Z',
  is_scheduled: false,
});

function mockCandidates(withExpedited = true) {
  vi.mocked(useFetch).mockReturnValue({
    data: {
      data: {
        groups: [
          {
            category: 'reason_1',
            label: 'High risk',
            protocols: [
              candidate(1, 'new_protocol', 'High risk'),
              candidate(2, 'new_protocol', 'Vulnerable group'),
            ],
          },
          {
            category: 'previously_approved',
            label: 'Previously Approved Protocols',
            protocols: [candidate(3, 'previously_approved', 'SAE reported')],
          },
        ],
        expedited_approved: {
          since: null,
          protocols: withExpedited
            ? [
                {
                  id: 9,
                  protocol_num: 'EXP-9',
                  public_title: 'Expedited title',
                  status: 'approved',
                  pi_name: 'Dr Pi',
                  pi_names: ['Dr Pi'],
                  risk_level: 'Minimal Risk',
                  approved_on: '2026-09-20T05:00:00Z',
                },
              ]
            : [],
        },
      },
    },
  } as never);
}

let formValues: MeetingFormValues | undefined;

function Harness() {
  const form = useForm({
    initialValues: { protocols: [] as string[] } as never,
  });
  formValues = form.values as MeetingFormValues;
  return <SelectMeetingCandidates form={form as never} id={7} />;
}

function renderIt() {
  return render(
    <TestProvider>
      <MemoryRouter>
        <Harness />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Meeting scheduling candidates', () => {
  beforeEach(() => vi.clearAllMocks());

  test('shows one section per category with the marking reason', () => {
    mockCandidates();
    renderIt();
    const newSection = screen.getByTestId('reason_1');
    const oldSection = screen.getByTestId('previously_approved');
    expect(
      within(newSection).getByText('High risk', { selector: 'p' }),
    ).toBeTruthy();
    expect(within(newSection).getByText('PN-1')).toBeTruthy();
    expect(within(newSection).getByText(/Reason: High risk/)).toBeTruthy();
    expect(within(oldSection).getByText('PN-3')).toBeTruthy();
    expect(within(oldSection).getByText(/SAE reported/)).toBeTruthy();
  });

  test('select all works per category', () => {
    mockCandidates();
    renderIt();
    const newSection = screen.getByTestId('reason_1');
    fireEvent.click(within(newSection).getByLabelText('Select all'));
    expect(formValues?.protocols).toEqual(['1', '2']);
  });

  test('shows the expedited approvals as one report file to preview or download', () => {
    mockCandidates();
    renderIt();
    const file = screen.getByTestId('expedited-report-file');
    expect(within(file).getByText('Expedited Review Report')).toBeTruthy();
    expect(within(file).getByText(/1 protocol approved/)).toBeTruthy();
    // The full list is no longer shown in the form
    expect(screen.queryByText('EXP-9')).toBeNull();
    expect(within(file).queryAllByRole('checkbox')).toHaveLength(0);
    fireEvent.click(within(file).getByText('Preview'));
    expect(downloadAuthFile).toHaveBeenCalledWith(
      expect.stringContaining('protocols/meetings/expedited-report/?irc='),
      'preview',
      expect.any(String),
    );
    fireEvent.click(within(file).getByText('Download'));
    expect(downloadAuthFile).toHaveBeenLastCalledWith(
      expect.any(String),
      'download',
      expect.any(String),
    );
  });

  test('counts zero when nothing was approved by expedited review', () => {
    mockCandidates(false);
    renderIt();
    expect(screen.getByText(/0 protocols approved/)).toBeTruthy();
  });
});
