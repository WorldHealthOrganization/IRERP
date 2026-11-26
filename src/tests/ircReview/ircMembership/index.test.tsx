import { TestProvider } from '@/tests/component/TestProvider';
import useIrc from '@hooks/useIrc';
import IrcMember from '@pages/auth/ircReview/ircMembership';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';

// Mock child components for simplicity
vi.mock('@components/Loader/member/memberValidationSkeleton', () => ({
  default: () => <div data-testid="skeleton" />,
}));
vi.mock('@components/membershipValidations', () => ({
  default: () => <div data-testid="membership-validations" />,
}));
vi.mock('./ircMembershipTable', () => ({
  default: () => <div data-testid="irc-table" />,
}));
vi.mock('./Organogram', () => ({
  default: () => <div data-testid="organogram" />,
}));

// Mock useIrc hook
vi.mock('@hooks/useIrc');

describe('IrcMember', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loader when loading', () => {
    (useIrc as Mock).mockReturnValue({
      isLoading: true,
      data: null,
    });

    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/irc/123']}>
          <Routes>
            <Route path="/irc/:id" element={<IrcMember />} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByTestId('skeleton')).toBeInTheDocument();
  });

  // it('renders validation and table when loaded', () => {
  //   (useIrc as Mock).mockReturnValue({
  //     isLoading: false,
  //     data: { data: { institute_organogram: false } },
  //   });

  //   render(
  //     <TestProvider>
  //       <MemoryRouter initialEntries={['/irc/123']}>
  //         <Routes>
  //           <Route path="/irc/:id" element={<IrcMember />} />
  //         </Routes>
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   expect(screen.getByTestId('membership-validations')).toBeInTheDocument();
  //   expect(screen.getByTestId('irc-table')).toBeInTheDocument();
  //   expect(screen.queryByTestId('organogram')).not.toBeInTheDocument();
  // });

  // it('renders Organogram when present in data', () => {
  //   (useIrc as Mock).mockReturnValue({
  //     isLoading: false,
  //     data: { data: { institute_organogram: true } },
  //   });

  //   render(
  //     <TestProvider>
  //       <MemoryRouter initialEntries={['/irc/123']}>
  //         <Routes>
  //           <Route path="/irc/:id" element={<IrcMember />} />
  //         </Routes>
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   expect(screen.getByTestId('organogram')).toBeInTheDocument();
  // });
});
