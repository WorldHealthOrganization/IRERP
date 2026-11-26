import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, it, vi, type Mock } from 'vitest';

// Mocks must be hoisted before imports
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
    useDispatch: vi.fn(),
  };
});

vi.mock('@hooks/useAppSettings', async () => ({
  usePlatformSettings: vi.fn(),
}));

vi.mock('@pages/auth/ircRegister/components/IrcFormElements', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`IrcFormElement-${props.elementProps?.id || 'unknown'}`}>
      IrcFormElement
    </div>
  ),
}));

vi.mock('@components/Form/helperText', () => ({
  __esModule: true,
  default: ({ helperText }: { helperText: string }) => <div>{helperText}</div>,
}));

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

import { usePlatformSettings } from '@hooks/useAppSettings';
import { MantineProvider } from '@mantine/core';
import RenewFields from '@pages/auth/ircRegister/ircDocument/components/RenewFields';
import * as reactReduxActual from 'react-redux';

describe('RenewFields', () => {
  const mockUseSelector = reactReduxActual.useSelector as unknown as Mock;
  const mockUseDispatch = reactReduxActual.useDispatch as unknown as Mock;
  const mockUsePlatformSettings = usePlatformSettings as unknown as Mock;

  const mockDispatch = vi.fn();

  const mockForm = {
    values: {
      renewal: {
        payment_proof: [{ id: 'file1' }, { id: 'file2' }],
        commitment_letter: [],
      },
    },
    getInputProps: (path: string) => ({
      name: path,
      value:
        mockForm.values?.renewal?.[
          path.split('.')[1] as keyof typeof mockForm.values.renewal
        ],
      onChange: () => {},
    }),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseDispatch.mockReturnValue(mockDispatch);

    mockUseSelector.mockImplementation((selectorFn: any) =>
      selectorFn({
        irc: {
          myActiveIrc: {
            renewal_commitment_letter: [
              { id: 'cl1', title: 'Letter 1', created_at: '2023-01-01' },
            ],
            supporting_document: {
              commitment_letter: [
                { id: 'cl2', title: 'Letter 2', created_at: '2023-02-01' },
              ],
              payment_proof: [
                { id: 'pp1', title: 'Proof 1', created_at: '2023-03-01' },
              ],
            },
            renewal_payment_proof: [
              { id: 'pp2', title: 'Proof 2', created_at: '2023-04-01' },
            ],
          },
        },
        form: { pendingFields: {} },
        settings: { erc_name: 'Test ERC' },
        followup: {
          followUps: [],
          pendingFields: [],
        },
      }),
    );

    mockUsePlatformSettings.mockReturnValue({
      settings: {
        erc_name: 'Test ERC',
      },
    });
  });

  beforeEach(() => {
    render(
      <MantineProvider>
        <RenewFields form={mockForm as any} />
      </MantineProvider>,
    );
  });

  it('renders form elements with proper test IDs', async () => {
    await waitFor(() => {
      expect(
        screen.getByTestId('IrcFormElement-commitment_letter'),
      ).toBeInTheDocument();
      expect(
        screen.getByTestId('IrcFormElement-payment_proof'),
      ).toBeInTheDocument();
      expect(
        screen.getByTestId('IrcFormElement-paid_amount'),
      ).toBeInTheDocument();
    });
  });

  it('renders helper text "Provide the total amount paid to the IRC"', async () => {
    await waitFor(() => {
      expect(
        screen.getByText('Provide the total amount paid to the IRC'),
      ).toBeInTheDocument();
    });
  });

  it('renders previous file titles for commitment letters', async () => {
    await waitFor(() => {
      expect(screen.getByText('Letter 1')).toBeInTheDocument();
      expect(screen.getByText('Letter 2')).toBeInTheDocument();
    });
  });

  it('renders previous file titles for payment proof', async () => {
    await waitFor(() => {
      expect(screen.getByText('Proof 1')).toBeInTheDocument();
      expect(screen.getByText('Proof 2')).toBeInTheDocument();
    });
  });

  // it('renders translation keys related to commitment letter', async () => {
  //   await waitFor(() => {
  //     const container = screen.getByTestId('root'); // or document.body

  //     expect(
  //       getByTextRecursive(
  //         container,
  //         'ircRegisterDocument.step.commitment_letter.label',
  //       ),
  //     ).toBeTruthy();
  //     expect(
  //       getByTextRecursive(
  //         container,
  //         'ircRegisterDocument.step.commitment_letter.button',
  //       ),
  //     ).toBeTruthy();
  //     expect(
  //       getByTextRecursive(
  //         container,
  //         'ircRegisterDocument.step.commitment_letter.description',
  //       ),
  //     ).toBeTruthy();
  //   });
  // });

  // it('renders translation keys related to payment proof', async () => {
  //   await waitFor(() => {
  //     expect(
  //       screen.getByText((text) =>
  //         text.includes('ircRegisterDocument.step.payment_proof.label'),
  //       ),
  //     ).toBeInTheDocument();
  //     expect(
  //       screen.getByText((text) =>
  //         text.includes('ircRegisterDocument.step.payment_proof.button'),
  //       ),
  //     ).toBeInTheDocument();
  //     expect(
  //       screen.getByText((text) =>
  //         text.includes('ircRegisterDocument.step.payment_proof.description'),
  //       ),
  //     ).toBeInTheDocument();
  //   });
  // });
});
