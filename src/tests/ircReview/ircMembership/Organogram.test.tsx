import { TestProvider } from '@/tests/component/TestProvider';
import Organogram from '@pages/auth/ircReview/ircMembership/Organogram';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// ✅ safe on globalThis
export {};

declare global {
  // Add properties to globalThis for TypeScript

  var __mockDownload: ReturnType<typeof vi.fn>;

  var __mockFollowUpData: {
    id: string;
    status: string;
    submitted: boolean;
    fields: unknown[];
    section: unknown | null;
    is_section: boolean;
  };
}

// ------------------- Mocks -------------------------

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: 'irc-123' }),
  };
});

vi.mock('@hooks/useIrc', () => ({
  default: () => ({
    data: {
      data: {
        id: 'irc-123',
        institute_organogram: [{ file: 'organogram.pdf' }],
        under_renewal: false,
      },
    },
  }),
}));

vi.mock('@libs/downloadAuthFile', () => {
  globalThis.__mockDownload = vi.fn();
  return {
    default: globalThis.__mockDownload,
  };
});

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    isSuperAdmin: true,
  }),
}));

vi.mock('../utils/useFollowUpHook', () => {
  globalThis.__mockFollowUpData = {
    id: 'follow-up-id',
    status: 'pending',
    submitted: false,
    fields: [],
    section: null,
    is_section: false,
  };
  return {
    default: () => ({
      canMarkFollowUp: () => true,
      canUpdateFollowUp: () => true,
      followUpWithField: () => globalThis.__mockFollowUpData,
    }),
  };
});

vi.mock(
  '@pages/auth/ircReview/supportingDocuments/components/documentFollowupAction',
  () => ({
    __esModule: true,
    default: () => <div data-testid="document-followup">FollowupComponent</div>,
  }),
);

// ------------------- Tests -------------------------

describe('Organogram component', () => {
  beforeEach(() => {
    globalThis.__mockDownload.mockClear();
  });

  it('renders title and download button', () => {
    render(
      <TestProvider>
        <Organogram />
      </TestProvider>,
    );

    expect(screen.getByText('Organogram')).toBeInTheDocument();
    expect(screen.getByText('Organogram File')).toBeInTheDocument();
    expect(screen.getByTestId('document-followup')).toBeInTheDocument();
  });

  it('calls downloadAuthFile on clicking download button', () => {
    render(
      <TestProvider>
        <Organogram />
      </TestProvider>,
    );

    const button = screen.getByText('Organogram File');
    fireEvent.click(button);

    expect(globalThis.__mockDownload).toHaveBeenCalledWith('organogram.pdf');
  });
});
