import CommentBox from '@components/comment/CommentBox';
import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useForm } from '@mantine/form';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: vi.fn(),
}));

const mockUtils = vi.mocked(useProtocolReviewUtils);
let formValues: Record<string, unknown> = {};

function Harness() {
  const form = useForm({
    initialValues: { comment_text: '' } as never,
  });
  formValues = form.values as Record<string, unknown>;
  return <CommentBox form={form as never} />;
}

function renderBox(roles: {
  isPureSecretaryRole?: boolean;
  isAssistantSecretaryRole?: boolean;
  isSubmitterRole?: boolean;
}) {
  mockUtils.mockReturnValue(roles as never);
  return render(
    <TestProvider>
      <MemoryRouter>
        <Harness />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('CommentBox internal option', () => {
  beforeEach(() => vi.clearAllMocks());

  test('secretary can keep a comment internal', () => {
    renderBox({ isPureSecretaryRole: true });
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(formValues.is_actionable).toBe(false);
    expect(formValues.visible_to_submitter).toBe(false);
    fireEvent.click(checkbox);
    expect(formValues.is_actionable).toBe(true);
    expect(formValues.visible_to_submitter).toBe(true);
  });

  test('assistant secretary sees the option', () => {
    renderBox({ isAssistantSecretaryRole: true });
    expect(screen.getByRole('checkbox')).toBeTruthy();
  });

  test('reviewers and researchers do not see the option', () => {
    renderBox({});
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  test('secretaries are told comments are sent by default', () => {
    renderBox({ isPureSecretaryRole: true });
    expect(
      screen.getByText(
        /sent to the researcher by default|disclaimer\.secretary/,
      ),
    ).toBeTruthy();
  });

  test('reviewers are told only the secretary can resolve or hide', () => {
    renderBox({});
    expect(
      screen.getByText(/Only the secretary can resolve|disclaimer\.member/),
    ).toBeTruthy();
  });

  test('the submitter gets no disclaimer', () => {
    renderBox({ isSubmitterRole: true });
    expect(screen.queryByText(/actionable|disclaimer\./)).toBeNull();
  });
});
