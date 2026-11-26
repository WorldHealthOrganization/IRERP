import { TestProvider } from '@/tests/component/TestProvider';
import IrcSupportingDocuments from '@pages/auth/ircReview/supportingDocuments';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('@hooks/useIrc', () => ({
  default: () => ({
    data: {
      data: {
        under_renewal: false,
        supporting_document: {
          commitment_letter: [{ id: 1, file: 'doc.pdf', title: 'Letter' }],
          payment_proof: [{ id: 2, file: 'payment.png', title: 'Proof' }],
          meeting_room_photos: [
            { id: 3, file: 'meeting.png', title: 'Meeting' },
          ],
          office_photos: [{ id: 4, file: 'office.mp4', title: 'Office' }],
          storage_facility_photos: [
            { id: 5, file: 'store.jpg', title: 'Storage' },
          ],
        },
        renewal_commitment_letter: [],
      },
    },
  }),
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({ isSuperAdmin: true }),
}));
// vi.mock('react-redux', () => ({
//   useSelector: () => [],
// }));

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: () => ({ id: '123' }),
}));

vi.mock('@pages/auth/ircReview/utils/useFollowUpHook', () => ({
  default: () => ({
    canMarkFollowUp: () => true,
    canUpdateFollowUp: () => true,
    followUpWithField: () => ({}),
  }),
}));
vi.mock(
  '@pages/auth/ircReview/supportingDocuments/components/commitmentLetter',
  () => ({
    __esModule: true,
    default: ({ commitmentLetter }: any) => (
      <div data-testid="commitment-letter">{commitmentLetter[0]?.title}</div>
    ),
  }),
);
vi.mock(
  '@pages/auth/ircReview/supportingDocuments/components/PaymentProof',
  () => ({
    __esModule: true,
    default: ({ paymentProof }: any) => (
      <div data-testid="payment-proof">{paymentProof[0]?.title}</div>
    ),
  }),
);
vi.mock('@components/ProtectedImage', () => ({
  __esModule: true,
  default: ({ src }: any) => <img data-testid="protected-image" src={src} />,
}));
vi.mock(
  '@pages/auth/ircReview/supportingDocuments/components/documentFollowupAction',
  () => ({
    __esModule: true,
    default: () => <div data-testid="followup-action" />,
  }),
);
describe('<IrcSupportingDocuments />', () => {
  const setup = () =>
    render(
      <TestProvider>
        <IrcSupportingDocuments />
      </TestProvider>,
    );

  it('renders CommitmentLetter', () => {
    setup();
    expect(screen.getByTestId('commitment-letter')).toHaveTextContent('Letter');
  });

  it('renders PaymentProof', () => {
    setup();
    expect(screen.getByTestId('payment-proof')).toHaveTextContent('Proof');
  });

  it('renders meeting room photos', () => {
    setup();
    expect(screen.getAllByTestId('protected-image')[0]).toHaveAttribute(
      'src',
      'meeting.png',
    );
  });

  it('renders office photos including video', () => {
    setup();
    const protectedImages = screen.getAllByTestId('protected-image');

    // Find one with "office.mp4" as src
    const officeVideo = protectedImages.find((img) =>
      img.getAttribute('src')?.includes('office.mp4'),
    );

    expect(officeVideo).toBeDefined();
    expect(officeVideo).toHaveAttribute('src', 'office.mp4');
  });

  it('renders storage facility photos', () => {
    setup();
    const protectedImages = screen.getAllByTestId('protected-image');

    const storageImg = protectedImages.find((img) =>
      img.getAttribute('src')?.includes('store.jpg'),
    );

    expect(storageImg).toBeDefined();
    expect(storageImg).toHaveAttribute('src', 'store.jpg');
  });

  it('renders followup actions for each section', () => {
    setup();
    expect(screen.getAllByTestId('followup-action').length).toBeGreaterThan(0);
  });
});
