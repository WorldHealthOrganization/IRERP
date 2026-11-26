import { TestProvider } from '@/tests/component/TestProvider';
import MeetingDocumentEditor from '@pages/auth/meetings/components/meetingDocumentEditor';
import useFetch from '@hooks/useFetch';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

vi.mock('@hooks/useFetch', () => ({ default: vi.fn() }));
// The confirmation is accepted straight away
vi.mock('@mantine/modals', () => ({
  modals: {
    openConfirmModal: ({ onConfirm }: { onConfirm: () => void }) => onConfirm(),
  },
}));
vi.mock('@components/Form/Elements', () => ({
  default: ({ value }: { value: string }) => (
    <div data-testid="editor-content">{value}</div>
  ),
}));

const saved = {
  html: '<p>Saved minutes</p>',
  saved: true,
  saved_at: '2026-10-15T08:00:00Z',
  template_html: '<p>Old decision</p>',
};

function setup(refetched: string) {
  const refetch = vi.fn().mockResolvedValue({
    data: { data: { ...saved, template_html: refetched } },
  });
  vi.mocked(useFetch).mockImplementation(((_url: string, method: string) =>
    method === 'get'
      ? { data: { data: saved }, isLoading: false, refetch }
      : { mutate: vi.fn(), isPending: false }) as never);
  return refetch;
}

function renderEditor(outOfDate = false) {
  render(
    <TestProvider>
      <MeetingDocumentEditor
        url="/protocols/meetings/7/minutes-draft/"
        meetingId={7}
        title="Minutes"
        description=""
        outOfDate={outOfDate}
      />
    </TestProvider>,
  );
}

describe('Refreshing the meeting minutes', () => {
  test('regenerates them from the latest decisions on the server', async () => {
    const refetch = setup('<p>Decision: Approved</p>');
    renderEditor();
    expect(screen.getByTestId('editor-content').textContent).toContain(
      'Saved minutes',
    );
    fireEvent.click(screen.getByTestId('refresh-document'));
    await waitFor(() =>
      expect(screen.getByTestId('editor-content').textContent).toContain(
        'Decision: Approved',
      ),
    );
    expect(refetch).toHaveBeenCalled();
  });

  test('warns when the decisions changed after the minutes were saved', () => {
    setup('<p>x</p>');
    renderEditor(true);
    expect(screen.getByTestId('document-out-of-date')).toBeTruthy();
  });
});
