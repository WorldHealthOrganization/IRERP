// src/tests/ircReview/components/CommitmentLetter.test.tsx

import { TestProvider } from '@/tests/component/TestProvider';
import CommitmentLetter from '@pages/auth/ircReview/supportingDocuments/components/commitmentLetter';
import { render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { beforeEach, describe, it, vi } from 'vitest';

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: () => ({ id: 'irc-123' }),
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    isSuperAdmin: true,
  }),
}));

vi.mock('../../utils/useFollowUpHook', () => ({
  __esModule: true,
  default: () => ({
    followUpWithField: () => ({
      id: '123',
      status: 'pending',
      submitted: true,
      fields: [],
    }),
    canMarkFollowUp: () => true,
    canUpdateFollowUp: () => true,
  }),
}));

vi.mock('../../utils/followUp.utils', () => ({
  getFollowUpFieldsColor: () => ({
    bg: 'lightgray',
    border: 'gray',
  }),
}));

vi.mock('@libs/downloadAuthFile', () => {
  return {
    __esModule: true,
    default: vi.fn(),
  };
});

describe('CommitmentLetter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockIrcDetails = {
    under_renewal: false,
    irc_status: 'pending',
  };

  const commitmentLetter = [
    {
      file: 'https://example.com/letter1.pdf',
      title: 'Letter 1',
      created_at: '2024-06-01T00:00:00Z',
    },
    {
      file: 'https://example.com/letter2.pdf',
      title: 'Letter 2',
      created_at: '2024-06-15T00:00:00Z',
    },
  ];

  // it('renders title and download button', () => {
  //   render(
  //     <TestProvider>
  //       <CommitmentLetter
  //         commitmentLetter={commitmentLetter}
  //         ircDetails={mockIrcDetails as any}
  //       />
  //     </TestProvider>,
  //   );

  //   expect(screen.getByText('Commitment Letter')).toBeInTheDocument();

  //   const btn = screen.getAllByRole('button', {
  //     name: /commitment letter/i,
  //   })[0];

  //   expect(btn).toBeInTheDocument();
  //   fireEvent.click(btn);
  //   expect(downloadAuthFile).toHaveBeenCalledWith(
  //     'https://example.com/letter1.pdf',
  //   );
  // });

  it('renders multiple commitment letter records', () => {
    render(
      <TestProvider>
        <CommitmentLetter
          // @ts-expect-error fix later
          commitmentLetter={commitmentLetter}
          // @ts-expect-error fix later
          ircDetails={mockIrcDetails as unknown}
        />
      </TestProvider>,
    );

    expect(screen.getByText('Letter 1')).toBeInTheDocument();
    expect(screen.getByText('Letter 2')).toBeInTheDocument();

    expect(
      screen.getByText(dayjs('2024-06-01').format('MMM D, YYYY')),
    ).toBeInTheDocument();
    expect(
      screen.getByText(dayjs('2024-06-15').format('MMM D, YYYY')),
    ).toBeInTheDocument();
  });
});
