import { ROLES } from '@/constants/protocols';
import {
  canPerformProtocolSecretaryActions,
  getEffectiveProtocolReviewRole,
  isDelegatedProtocolAdmin,
} from '@pages/auth/protocolReview/utils/secretaryDelegation.utils';

describe('protocol secretary delegation', () => {
  it.each([ROLES.SECRETARY, ROLES.ADMIN_SECRETARY])(
    'allows %s when there is no conflict of interest',
    (role) => {
      expect(
        canPerformProtocolSecretaryActions({
          role,
          hasConflictOfInterest: false,
        }),
      ).toBe(true);
    },
  );

  it('does not allow Protocol Admin when there is no conflict of interest', () => {
    expect(
      canPerformProtocolSecretaryActions({
        role: ROLES.ADMIN,
        hasConflictOfInterest: false,
      }),
    ).toBe(false);
  });

  it.each([ROLES.SECRETARY, ROLES.ADMIN_SECRETARY])(
    'blocks %s when there is a conflict of interest',
    (role) => {
      expect(
        canPerformProtocolSecretaryActions({
          role,
          hasConflictOfInterest: true,
        }),
      ).toBe(false);
    },
  );

  it('allows Protocol Admin when there is a conflict of interest', () => {
    expect(
      canPerformProtocolSecretaryActions({
        role: ROLES.ADMIN,
        hasConflictOfInterest: true,
      }),
    ).toBe(true);
    expect(
      isDelegatedProtocolAdmin({
        role: ROLES.ADMIN,
        hasConflictOfInterest: true,
      }),
    ).toBe(true);
  });

  it.each([ROLES.REVIEWER, ROLES.SUBMITTER, ROLES.ASSISTANT_SECRETARY])(
    'does not grant secretary authority to unrelated role %s',
    (role) => {
      expect(
        canPerformProtocolSecretaryActions({
          role,
          hasConflictOfInterest: true,
        }),
      ).toBe(false);
    },
  );

  it('maps the delegated Protocol Admin to the secretary workflow role', () => {
    expect(
      getEffectiveProtocolReviewRole({
        role: ROLES.ADMIN,
        hasConflictOfInterest: true,
      }),
    ).toBe(ROLES.ADMIN_SECRETARY);
  });

  it('removes the secretary workflow role from a conflicted secretary', () => {
    expect(
      getEffectiveProtocolReviewRole({
        role: ROLES.SECRETARY,
        hasConflictOfInterest: true,
      }),
    ).toBeUndefined();
  });
});
