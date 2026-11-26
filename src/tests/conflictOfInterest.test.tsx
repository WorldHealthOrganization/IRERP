import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReview from '@/queries/protocolQuery';
import ConflictOfInterestNotices from '@pages/auth/protocolReview/components/conflictOfInterest';
import { hasDeclaredCOI } from '@pages/auth/protocolReview/components/conflictOfInterest/COITag';
import { handleOpenDeclareCOIModal } from '@pages/auth/protocolReview/components/conflictOfInterest/DeclareCOIModal';
import useIsLeadSecretary from '@pages/auth/protocolReview/hooks/useIsLeadSecretary';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

vi.mock('@pages/auth/protocolReview/hooks/useIsLeadSecretary', () => ({
  default: vi.fn(() => false),
}));
vi.mock('@/queries/protocolQuery', () => ({ default: vi.fn() }));
vi.mock(
  '@pages/auth/protocolReview/components/conflictOfInterest/DeclareCOIModal',
  () => ({ handleOpenDeclareCOIModal: vi.fn() }),
);

const NO_COI = {
  i_have_coi: false,
  can_declare: false,
  no_eligible_member: false,
  chairman_has_coi: false,
  is_acting_secretary: false,
  acting_secretary_left: false,
  can_take_over: false,
  conflicted_profile_ids: [],
  declaration: null,
};

function renderNotices(coi: Partial<typeof NO_COI> = {}, isLead = false) {
  vi.mocked(useIsLeadSecretary).mockReturnValue(isLead);
  vi.mocked(useProtocolReview).mockReturnValue([
    { coi: { ...NO_COI, ...coi } },
  ] as never);
  render(
    <TestProvider>
      <MemoryRouter>
        <ConflictOfInterestNotices />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Conflict of interest notices', () => {
  test('a conflicted secretary is asked to declare', async () => {
    renderNotices({ i_have_coi: true, can_declare: true });
    expect(screen.getByTestId('coi-conflicted')).toBeTruthy();
    await userEvent.setup().click(screen.getByTestId('coi-declare'));
    expect(handleOpenDeclareCOIModal).toHaveBeenCalled();
  });

  test('the lead can declare a conflict the system did not detect', () => {
    renderNotices({ can_declare: true }, true);
    expect(screen.getByTestId('coi-lead')).toBeTruthy();
    expect(screen.queryByTestId('coi-conflicted')).toBeNull();
  });

  test('nothing for a secretary who is neither conflicted nor the lead', () => {
    renderNotices({ can_declare: true });
    expect(screen.queryByTestId('coi-declare')).toBeNull();
  });

  test('only information when nobody in the IRC is eligible', () => {
    renderNotices({
      i_have_coi: true,
      can_declare: true,
      no_eligible_member: true,
    });
    expect(screen.getByTestId('coi-no-eligible')).toBeTruthy();
    expect(screen.queryByTestId('coi-declare')).toBeNull();
  });

  test('the acting secretary declaration is shown with its reason', () => {
    renderNotices({
      is_acting_secretary: true,
      declaration: {
        declared_by: 'Sita',
        reason: 'Spouse is the PI',
        declared_at: '2026-11-02T10:00:00Z',
        acting_secretary: 'Ram',
      },
    } as never);
    expect(screen.getByTestId('coi-acting').textContent).toContain(
      'Spouse is the PI',
    );
  });

  test('a secretary takes over when the acting secretary has left the IRC', () => {
    renderNotices({ acting_secretary_left: true, can_take_over: true });
    expect(screen.getByTestId('coi-acting-left')).toBeTruthy();
    expect(screen.getByTestId('coi-take-over')).toBeTruthy();
  });

  test('others only see that the acting secretary has left', () => {
    renderNotices({ acting_secretary_left: true });
    expect(screen.getByTestId('coi-acting-left')).toBeTruthy();
    expect(screen.queryByTestId('coi-take-over')).toBeNull();
  });

  test('the lead is told when the chairman has a conflict', () => {
    renderNotices({ chairman_has_coi: true }, true);
    expect(screen.getByTestId('coi-chairman')).toBeTruthy();
  });
});

describe('Declared COI tag', () => {
  test.each([
    ['yes', true],
    ['Not Sure', true],
    ['not_sure', true],
    ['no', false],
    [undefined, false],
  ])('%s → %s', (value, expected) => {
    expect(hasDeclaredCOI(value)).toBe(expected);
  });
});
