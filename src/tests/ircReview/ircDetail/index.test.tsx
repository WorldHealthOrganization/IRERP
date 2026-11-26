import { TestProvider } from '@/tests/component/TestProvider';
import * as useAppSettingsModule from '@hooks/useAppSettings';
import * as useIrcModule from '@hooks/useIrc';
import IrcDetails from '@pages/auth/ircReview/ircDetails';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, it, vi, type Mock } from 'vitest';

// ✅ Mock react-router-dom and override useParams
vi.mock('react-router-dom', async () => {
  const actual: unknown =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    // @ts-expect-error fix later
    ...actual,
    useParams: () => ({ id: '123' }),
  };
});

// ✅ Mock sub-components
vi.mock('@pages/auth/ircReview/FieldWithMarkFollowUp', () => ({
  default: ({ fieldTitle }: { fieldTitle: string }) => (
    <div data-testid="field">{fieldTitle}</div>
  ),
}));
vi.mock('./components/skeleton', () => ({
  default: () => <div data-testid="skeleton">Loading...</div>,
}));

describe('IrcDetails Component', () => {
  beforeEach(() => {
    (
      vi.spyOn(useAppSettingsModule, 'usePlatformSettings') as unknown as Mock
    ).mockReturnValue({
      settings: { erc_name: 'ERC' },
      isLoading: false,
      isFetching: false,
      isSuccess: true,
      isError: false,
      error: false,
    });

    (vi.spyOn(useIrcModule, 'default') as unknown as Mock).mockReturnValue({
      data: {
        data: {
          name: 'Test IRC',
          institution: {
            name: 'Test Institute',
            institute_nature: 'public',
            institute_type_name: 'University',
            website: 'https://example.com',
          },
          is_new_irc: false,
          committee_name: 'institutional',
          estd_year: 2020,
          address: { street: 'Main St', city: 'Kathmandu' },
          room_no: '101',
          director: { name: 'Director Name' },
          contact_person: {
            email: 'test@example.com',
            first_name: 'Test',
            last_name: 'User',
            phone: '123456789',
          },
          authority_letter: [{ file: 'file1.pdf' }],
          irc_registration_document: [{ file: 'regdoc1.pdf' }],
          juridiction_scope: 'institution',
          juridiction_department_name: 'Dept',
          scope_non_intervention: ['Survey'],
          scope_intervention: ['Clinical Trial'],
          is_accredited: true,
          accreditation: ['Agency A'],
        },
      },
      isFetched: true,
    });
  });

  it('renders institute and IRC details', () => {
    render(
      <TestProvider>
        <IrcDetails />
      </TestProvider>,
    );
    expect(screen.getByText('Institute Details')).toBeInTheDocument();
    expect(screen.getByText('ERC Details')).toBeInTheDocument();
    expect(screen.getAllByTestId('field').length).toBeGreaterThan(0);
  });

  // it('renders loading skeleton when data is not fetched', () => {
  //   (vi.spyOn(useIrcModule, 'default') as unknown as Mock).mockReturnValue({
  //     isFetched: false,
  //     isLoading: true,
  //   });

  //   render(
  //     <TestProvider>
  //       <IrcDetails />
  //     </TestProvider>,
  //   );
  //   expect(screen.getByTestId('skeleton')).toBeInTheDocument();
  // });
});
