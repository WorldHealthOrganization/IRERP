import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, it, vi, type Mock } from 'vitest';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
// ✅ Mock react-redux
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
  };
});

// ✅ Mock useAppSettings
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'Test ERC' },
  }),
}));

// ✅ Mock Translation
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// ✅ Mock IrcFormElements
vi.mock('@pages/auth/ircRegister/components/IrcFormElements', () => ({
  __esModule: true,
  default: ({ elementProps }: any) => (
    <div data-testid={`irc-form-element-${elementProps?.id}`}>Mock Element</div>
  ),
}));

// ✅ Mock MarkasFixedModal just to avoid internal complexity
vi.mock('@pages/auth/ircRegister/components/Markasfixed', () => ({
  __esModule: true,
  default: () => <div>Mocked Modal</div>,
}));

// ✅ Now import actual component
import { TestProvider } from '@/tests/component/TestProvider';
import IrcResearchEngage from '@pages/auth/ircRegister/researchIrcProfile/ircResearchEngage';
import { useSelector } from 'react-redux';

describe('IrcResearchEngage', () => {
  const mockUseSelector = useSelector as unknown as Mock;

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseSelector.mockImplementation((selectorFn: any) =>
      selectorFn({
        irc: {
          draftIrcData: {
            juridiction_scope: 'National',
          },
        },
        followup: {
          followUps: [],
          pendingFields: [],
        },
      }),
    );
  });

  it('renders IrcResearchEngage with form section and mock elements', () => {
    const mockForm = {
      getValues: () => ({
        has_engaged_in_research: 'true',
      }),
      getInputProps: () => ({
        value: 'true',
        onChange: vi.fn(),
      }),
    };

    render(
      <TestProvider>
        <MantineProvider>
          <IrcResearchEngage form={mockForm as any} />
        </MantineProvider>
      </TestProvider>,
    );

    // Test rendering container
    expect(screen.getByTestId('research-engage')).toBeInTheDocument();

    // ✅ Test translation key rendered
    expect(
      screen.getByText(
        'completeIrcRegister.steps.researchProfile.researchEngagement.title',
      ),
    ).toBeInTheDocument();

    // ✅ Ensure FormElement is rendered
    expect(
      screen.getByTestId('irc-form-element-has_engaged_in_research'),
    ).toBeInTheDocument();
  });
});
