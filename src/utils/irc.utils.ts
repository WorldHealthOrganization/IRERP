import { IRC } from '@/interface/irc.interface';

export enum IRCSTATUS {
  DRAFT = 'draft',
  PENDING_APPROVAL_INITIAL_SUBMISSION = 'pending_approval_initial_submission',
  PENDING_APPROVAL_REVISED_SUBMISSION = 'pending_approval_revised_submission',
  PENDING_APPROVAL_PENDING_RESUBMISSION = 'pending_approval_pending_resubmission',
  PENDING_APPROVAL = 'pending_approval',
  ACTIVE_INITIAL_SUBMISSION = 'active_initial_submission',
  ACTIVE_REVISED_SUBMISSION = 'active_revised_submission',
  ACTIVE_PENDING_RESUBMISSION = 'active_pending_resubmission',
  ACTIVE = 'active',
  REJECTED = 'rejected',
  INACTIVE = 'inactive',
}

export function getIrcStatus(irc: IRC | undefined | null) {
  if (!irc) return null;
  if (irc.is_draft) return IRCSTATUS.DRAFT;
  const { irc_status, stage } = irc;
  switch (irc_status) {
    case 'active':
      if (stage === 'initial_submission')
        return IRCSTATUS.ACTIVE_INITIAL_SUBMISSION;
      if (stage === 'revised_submission')
        return IRCSTATUS.ACTIVE_REVISED_SUBMISSION;
      if (stage === 'pending_resubmission')
        return IRCSTATUS.ACTIVE_PENDING_RESUBMISSION;
      return IRCSTATUS.ACTIVE;
    case 'rejected':
      return IRCSTATUS.REJECTED;
    case 'inactive':
      return IRCSTATUS.INACTIVE;
    case 'pending_approval':
      if (stage === 'initial_submission')
        return IRCSTATUS.PENDING_APPROVAL_INITIAL_SUBMISSION;
      if (stage === 'revised_submission')
        return IRCSTATUS.PENDING_APPROVAL_REVISED_SUBMISSION;
      if (stage === 'pending_resubmission')
        return IRCSTATUS.PENDING_APPROVAL_PENDING_RESUBMISSION;
      return IRCSTATUS.PENDING_APPROVAL;
    default:
      return null;
  }
}

type TRoleOption = { value: string; label: string };

function findRoleLabel(value: string): string | undefined {
  const roles: TRoleOption[] = [
    ...__IRC_ROLES__,
    ...__ADDITIONAL_IRC_ROLES__,
    ...__ROLES__,
  ];
  return roles.find((role) => role.value === value)?.label;
}

export function getNormalizedIRCRole(role: string): string {
  return findRoleLabel(role) || '';
}

const ROLE_DISPLAY_OVERRIDES: Record<string, string> = {
  admin_secretary: 'Admin & Secretary',
  assistant_secretary: 'Assistant Secretary',
  irc_admin: 'IRC Admin',
  reviewer: 'Reviewer',
  submitter: 'Submitter',
  site_admin: 'Site Admin',
  site_secretary: 'Site Secretary',
  site_chairman: 'Site Chairperson',
  site_admin_secretary: 'Site Admin & Secretary',
  site_assistant_secretary: 'Site Assistant Secretary',
};

export function getRoleDisplayLabel(role?: string | null): string {
  if (!role) return '';
  const value = role.toLowerCase();
  return findRoleLabel(value) || ROLE_DISPLAY_OVERRIDES[value] || role;
}

/**
 * "Name, District" for an IRC or an institute; only the name when the district
 * is not known (blank or "N/A").
 */
export function formatNameWithDistrict(
  name?: string | null,
  district?: string | null,
): string {
  const place = district?.trim();
  return [name?.trim(), place && place !== 'N/A' ? place : undefined]
    .filter(Boolean)
    .join(', ');
}

/**
 * An IRC's display name with its district: "IRC Name, District". The district
 * is the city of the IRC's institution; only the name when it's not known.
 */
export const formatIrcName = formatNameWithDistrict;

/** An institute's display name with its district: "Institute Name, District". */
export const formatInstitutionName = formatNameWithDistrict;
