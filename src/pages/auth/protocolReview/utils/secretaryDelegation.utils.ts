import { ROLES } from '@/constants/protocols';

const PROTOCOL_SECRETARY_ROLES: ROLES[] = [
  ROLES.SECRETARY,
  ROLES.ADMIN_SECRETARY,
];

export function isDelegatedProtocolAdmin({
  role,
  hasConflictOfInterest,
}: {
  role?: ROLES;
  hasConflictOfInterest?: boolean;
}) {
  return hasConflictOfInterest === true && role === ROLES.ADMIN;
}

export function canPerformProtocolSecretaryActions({
  role,
  hasConflictOfInterest,
}: {
  role?: ROLES;
  hasConflictOfInterest?: boolean;
}) {
  if (hasConflictOfInterest === true) {
    return isDelegatedProtocolAdmin({ role, hasConflictOfInterest });
  }

  return !!role && PROTOCOL_SECRETARY_ROLES.includes(role);
}

export function getEffectiveProtocolReviewRole({
  role,
  hasConflictOfInterest,
}: {
  role?: ROLES;
  hasConflictOfInterest?: boolean;
}): ROLES | undefined {
  if (hasConflictOfInterest !== true) {
    return role;
  }

  if (role === ROLES.ADMIN) {
    return ROLES.ADMIN_SECRETARY;
  }

  if (role && PROTOCOL_SECRETARY_ROLES.includes(role)) {
    return undefined;
  }

  return role;
}
