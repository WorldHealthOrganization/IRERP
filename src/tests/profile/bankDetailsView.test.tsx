import useFetch from '@hooks/useFetch';
import BankDetailsView, {
  maskValue,
} from '@pages/auth/users/profile/bankDetails';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

vi.mock('@hooks/useFetch');
const mockUseFetch = useFetch as unknown as Mock;

const bankDetail = {
  id: 1,
  account_holder_name: 'Test User',
  bank_name: 'Nepal Bank',
  branch_name: 'Kathmandu',
  account_number: '0123456789',
  account_type: 'savings',
  pan_number: '123456789',
};

const mockFetch = (data: object, isLoading = false) =>
  mockUseFetch.mockReturnValue({
    data: isLoading ? undefined : { data },
    isLoading,
  } as unknown as ReturnType<typeof useFetch>);

const renderView = (profileId?: ID) =>
  render(
    <TestProvider>
      <MemoryRouter>
        <BankDetailsView profileId={profileId} />
      </MemoryRouter>
    </TestProvider>,
  );

describe('BankDetailsView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches own bank details when no profile id is given', () => {
    mockFetch({});
    renderView();
    expect(mockUseFetch).toHaveBeenCalledWith(
      '/profiles/bank-details/',
      'get',
      {
        enabled: true,
        retry: false,
      },
    );
  });

  it("fetches the viewed profile's bank details when a profile id is given", () => {
    mockFetch({});
    renderView('7');
    expect(mockUseFetch).toHaveBeenCalledWith(
      '/profiles/7/bank-details/',
      'get',
      { enabled: true, retry: false },
    );
  });

  it('masks account and PAN numbers by default', () => {
    mockFetch(bankDetail);
    renderView('7');
    expect(screen.getByTestId('bank-details-view')).toBeInTheDocument();
    ['Test User', 'Nepal Bank', 'Kathmandu', '••••••6789', '•••••6789'].forEach(
      (value) => expect(screen.getByText(value)).toBeInTheDocument(),
    );
    expect(screen.queryByText('0123456789')).not.toBeInTheDocument();
    expect(screen.queryByText('123456789')).not.toBeInTheDocument();
    expect(
      screen.getByText(
        /completeProfile.steps.bankDetails.accountTypes.savings/,
      ),
    ).toBeInTheDocument();
  });

  it('reveals and hides the full numbers with the toggle', async () => {
    const user = userEvent.setup();
    mockFetch(bankDetail);
    renderView('7');
    await user.click(screen.getByTestId('bank-details-reveal'));
    expect(screen.getByText('0123456789')).toBeInTheDocument();
    expect(screen.getByText('123456789')).toBeInTheDocument();
    await user.click(screen.getByTestId('bank-details-reveal'));
    expect(screen.queryByText('0123456789')).not.toBeInTheDocument();
  });

  it('maskValue keeps only the last 4 characters', () => {
    expect(maskValue('0123456789')).toBe('••••••6789');
    expect(maskValue('1234')).toBe('1234');
  });

  it('does not show the reveal toggle when nothing is added', () => {
    mockFetch({});
    renderView();
    expect(screen.queryByTestId('bank-details-reveal')).not.toBeInTheDocument();
  });

  it('shows empty state with an add link on own profile', () => {
    mockFetch({});
    renderView();
    expect(screen.getByTestId('bank-details-empty')).toBeInTheDocument();
    expect(screen.getByTestId('add-bank-details-button')).toHaveAttribute(
      'href',
      '/edit-profile/bank-details',
    );
    expect(
      screen.getByText(/completeProfile.steps.bankDetails.description/),
    ).toBeInTheDocument();
  });

  it("shows empty state without an add link on another user's profile", () => {
    mockFetch({});
    renderView('7');
    expect(screen.getByTestId('bank-details-empty')).toBeInTheDocument();
    expect(
      screen.queryByTestId('add-bank-details-button'),
    ).not.toBeInTheDocument();
  });

  it('shows the payment disclaimer on own saved bank details only', () => {
    mockFetch(bankDetail);
    const { unmount } = renderView();
    expect(screen.getByTestId('bank-details-disclaimer')).toHaveTextContent(
      'completeProfile.steps.bankDetails.disclaimer',
    );
    unmount();
    // Another user's details (e.g. a secretary viewing a reviewer)
    renderView('7');
    expect(screen.getByTestId('bank-details-view')).toBeInTheDocument();
    expect(screen.queryByTestId('bank-details-disclaimer')).toBeNull();
  });

  it('does not show the disclaimer when nothing is added', () => {
    mockFetch({});
    renderView();
    expect(screen.queryByTestId('bank-details-disclaimer')).toBeNull();
  });

  it('shows a loader while fetching', () => {
    mockFetch({}, true);
    renderView();
    expect(screen.queryByTestId('bank-details-view')).not.toBeInTheDocument();
    expect(screen.queryByTestId('bank-details-empty')).not.toBeInTheDocument();
  });
});
