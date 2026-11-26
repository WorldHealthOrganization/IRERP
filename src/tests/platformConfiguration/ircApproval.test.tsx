import IrcApprovalContainer from '@pages/auth/settings/platformConfig/components/IrcApproval';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

vi.mock('@/components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <>{tkey}</>,
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('irc approval page', () => {
  const renderIrcApprovalPage = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <IrcApprovalContainer />
        </MemoryRouter>
      </TestProvider>,
    );
  };
  // test('role based training title check', async () => {
  //   renderIrcApprovalPage();
  //   expect(
  //     await screen.findByText(/ircApproval.roleBaseTraining.title/i),
  //   ).toBeInTheDocument();
  // });
  // test('ircApproval membership title check', async () => {
  //   renderIrcApprovalPage();
  //   expect(
  //     await screen.findByText(/ircApproval.membership.title/i),
  //   ).toBeInTheDocument();
  // });

  test('member min input label check', async () => {
    renderIrcApprovalPage();
    expect(
      await screen.findByLabelText(/ircApproval.memberInput.minInputLabel/i),
    ).toBeInTheDocument();
  });
  test('member max input label check', async () => {
    renderIrcApprovalPage();
    expect(
      await screen.findByLabelText(/ircApproval.memberInput.maxInputLabel/i),
    ).toBeInTheDocument();
  });
});
