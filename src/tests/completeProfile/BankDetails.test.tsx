import BankDetailsForm from '@pages/auth/users/completeProfile/bankDetails';
import { bankDetailsFormSubmitHandler } from '@pages/auth/users/utils';
import { bankDetailsSchema, BankDetails } from '@/validations/user.validation';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserver;

const mockPost = vi.fn();
const mockDelete = vi.fn();
vi.mock('@libs/cax', async () => ({
  ...(await vi.importActual<typeof import('@libs/cax')>('@libs/cax')),
  default: () => ({ post: mockPost, delete: mockDelete }),
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return { ...actual, useNavigate: () => mockNavigate };
});

const validDetails: BankDetails = {
  add_bank_details: true,
  account_holder_name: 'Test User',
  bank_name: 'Nepal Bank',
  branch_name: 'Kathmandu',
  account_number: '0123456789',
  account_type: 'savings',
  pan_number: '123456789',
};

const T_KEY = 'completeProfile.steps.bankDetails';

function renderForm() {
  return render(
    <TestProvider>
      <MemoryRouter>
        <BankDetailsForm />
      </MemoryRouter>
    </TestProvider>,
  );
}

const toggle = () =>
  fireEvent.click(
    screen.getByRole('switch', { name: new RegExp(`${T_KEY}.toggle`) }),
  );

describe('bankDetailsSchema', () => {
  it('accepts no bank fields when the toggle is off', () => {
    expect(
      bankDetailsSchema.safeParse({ add_bank_details: false }).success,
    ).toBe(true);
  });

  it('accepts complete details', () => {
    expect(bankDetailsSchema.safeParse(validDetails).success).toBe(true);
  });

  it.each([
    ['pan_number', '12345678'],
    ['pan_number', '1234567890'],
    ['pan_number', '12345678A'],
    ['account_number', '12-34'],
    ['account_type', ''],
    ['bank_name', '  '],
  ])('rejects invalid %s (%s) when the toggle is on', (field, value) => {
    const result = bankDetailsSchema.safeParse({
      ...validDetails,
      [field]: value,
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual([field]);
  });
});

describe('bankDetailsFormSubmitHandler', () => {
  beforeEach(() => vi.clearAllMocks());

  it('posts the bank details without the toggle flag', async () => {
    await bankDetailsFormSubmitHandler(validDetails);

    const { add_bank_details, ...body } = validDetails;
    expect(mockPost).toHaveBeenCalledWith('/profiles/bank-details/', body);
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it('removes the bank details when the toggle is off', async () => {
    await bankDetailsFormSubmitHandler({
      ...validDetails,
      add_bank_details: false,
    });
    expect(mockDelete).toHaveBeenCalledWith('/profiles/bank-details/');
    expect(mockPost).not.toHaveBeenCalled();
  });
});

describe('BankDetailsForm (create mode)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders the title and toggle with the fields hidden', () => {
    renderForm();
    expect(screen.getByText(`${T_KEY}.title`)).toBeInTheDocument();
    expect(screen.getByRole('switch')).not.toBeChecked();
    expect(screen.queryByTestId('bank-details-fields')).toBeNull();
  });

  it('shows the disclaimer and all six fields when toggled on', async () => {
    renderForm();
    toggle();

    expect(
      await screen.findByTestId('bank-details-disclaimer'),
    ).toHaveTextContent(`${T_KEY}.disclaimer`);
    [
      'accountHolderName',
      'bankName',
      'branchName',
      'accountNumber',
      'accountType',
      'panNumber',
    ].forEach((key) => {
      expect(
        screen.getAllByLabelText(new RegExp(`${T_KEY}.${key}\\b`))[0],
      ).toBeInTheDocument();
    });
  });

  it('shows validation errors and does not submit incomplete details', async () => {
    renderForm();
    toggle();
    fireEvent.change(
      await screen.findByLabelText(new RegExp(`${T_KEY}.panNumber`)),
      { target: { value: '1234' } },
    );
    // submit directly: native `required` validation would otherwise block the event in jsdom
    fireEvent.submit(
      screen
        .getByRole('button', { name: new RegExp(`${T_KEY}.finish`) })
        .closest('form') as HTMLFormElement,
    );

    const messageFor = (field: keyof BankDetails, value: string) =>
      bankDetailsSchema.safeParse({ ...validDetails, [field]: value }).error
        ?.issues[0].message as string;
    expect(
      await screen.findByText(messageFor('pan_number', '1234')),
    ).toBeInTheDocument();
    expect(screen.getByText(messageFor('bank_name', ''))).toBeInTheDocument();
    expect(mockPost).not.toHaveBeenCalled();
  });

  it('completes straight to the dashboard when the toggle is off', async () => {
    renderForm();
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(`${T_KEY}.finish`) }),
    );

    await waitFor(() =>
      expect(mockNavigate).toHaveBeenCalledWith('/auth/dashboard'),
    );
    expect(mockPost).not.toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it('goes back to the education step instead of skipping', () => {
    renderForm();
    expect(
      screen.getByRole('link', { name: new RegExp(`${T_KEY}.back`) }),
    ).toHaveAttribute('href', '/complete-profile/education-and-expertise');
    expect(
      screen.queryByRole('link', { name: new RegExp(`${T_KEY}.skip`) }),
    ).toBeNull();
  });
});
