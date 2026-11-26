import {
  formatIrcName,
  getNormalizedIRCRole,
  getRoleDisplayLabel,
} from '@utils/irc.utils';
import { describe, expect, it, vi } from 'vitest';

vi.stubGlobal('__IRC_ROLES__', [
  { label: 'Admin', value: 'admin', order: 2 },
  { label: 'Chairperson', value: 'chairman', order: 1 },
  { label: 'Member', value: 'member', order: 4 },
  { label: 'Secretary', value: 'secretary', order: 3 },
]);

vi.stubGlobal('__ADDITIONAL_IRC_ROLES__', [
  { label: 'Secretary & Admin', value: 'secretary_admin', order: 5 },
]);

vi.stubGlobal('__ROLES__', [
  { label: 'Super Admin', value: 'super_admin' },
  { label: 'Researcher', value: 'researcher' },
]);

describe('getRoleDisplayLabel', () => {
  it('maps chairman to Chairperson', () => {
    expect(getRoleDisplayLabel('chairman')).toBe('Chairperson');
  });

  it('maps base IRC roles from the role constants', () => {
    expect(getRoleDisplayLabel('admin')).toBe('Admin');
    expect(getRoleDisplayLabel('member')).toBe('Member');
    expect(getRoleDisplayLabel('secretary')).toBe('Secretary');
    expect(getRoleDisplayLabel('secretary_admin')).toBe('Secretary & Admin');
  });

  it('maps platform roles declared only in __ROLES__', () => {
    expect(getRoleDisplayLabel('super_admin')).toBe('Super Admin');
    expect(getRoleDisplayLabel('researcher')).toBe('Researcher');
    expect(getRoleDisplayLabel('irc_admin')).toBe('IRC Admin');
  });

  it('maps additional role labels not present in the role constants', () => {
    expect(getRoleDisplayLabel('admin_secretary')).toBe('Admin & Secretary');
    expect(getRoleDisplayLabel('assistant_secretary')).toBe(
      'Assistant Secretary',
    );
    expect(getRoleDisplayLabel('site_chairman')).toBe('Site Chairperson');
    expect(getRoleDisplayLabel('site_admin')).toBe('Site Admin');
    expect(getRoleDisplayLabel('site_secretary')).toBe('Site Secretary');
    expect(getRoleDisplayLabel('site_admin_secretary')).toBe(
      'Site Admin & Secretary',
    );
    expect(getRoleDisplayLabel('site_assistant_secretary')).toBe(
      'Site Assistant Secretary',
    );
    expect(getRoleDisplayLabel('reviewer')).toBe('Reviewer');
    expect(getRoleDisplayLabel('submitter')).toBe('Submitter');
  });

  it('matches roles case-insensitively', () => {
    expect(getRoleDisplayLabel('Chairman')).toBe('Chairperson');
    expect(getRoleDisplayLabel('CHAIRMAN')).toBe('Chairperson');
    expect(getRoleDisplayLabel('Site_Chairman')).toBe('Site Chairperson');
    expect(getRoleDisplayLabel('Secretary_Admin')).toBe('Secretary & Admin');
    expect(getRoleDisplayLabel('Super_Admin')).toBe('Super Admin');
  });

  it('returns the raw value for unknown roles', () => {
    expect(getRoleDisplayLabel('some_unknown_role')).toBe('some_unknown_role');
  });

  it('returns an empty string for missing roles', () => {
    expect(getRoleDisplayLabel('')).toBe('');
    expect(getRoleDisplayLabel(undefined)).toBe('');
    expect(getRoleDisplayLabel(null)).toBe('');
  });
});

describe('getNormalizedIRCRole', () => {
  it('resolves labels across the IRC and platform role constants', () => {
    expect(getNormalizedIRCRole('chairman')).toBe('Chairperson');
    expect(getNormalizedIRCRole('secretary_admin')).toBe('Secretary & Admin');
    expect(getNormalizedIRCRole('super_admin')).toBe('Super Admin');
  });

  it('returns an empty string for roles it does not know', () => {
    expect(getNormalizedIRCRole('site_chairman')).toBe('');
    expect(getNormalizedIRCRole('')).toBe('');
  });
});

describe('formatIrcName', () => {
  it('shows the IRC name with its district', () => {
    expect(formatIrcName('Nepal Eye Hospital IRC', 'Kathmandu')).toBe(
      'Nepal Eye Hospital IRC, Kathmandu',
    );
  });

  it('shows only the name when the district is not known', () => {
    expect(formatIrcName('NPH- IRC', null)).toBe('NPH- IRC');
    expect(formatIrcName('NPH- IRC', ' ')).toBe('NPH- IRC');
    expect(formatIrcName(undefined, undefined)).toBe('');
  });
});

describe('formatNameWithDistrict', () => {
  test('shows "Institute, District"', async () => {
    const { formatInstitutionName } = await import('@utils/irc.utils');
    expect(formatInstitutionName('Bir Hospital', 'Kathmandu')).toBe(
      'Bir Hospital, Kathmandu',
    );
  });

  test('just the name when the district is blank or N/A', async () => {
    const { formatNameWithDistrict } = await import('@utils/irc.utils');
    expect(formatNameWithDistrict('Bir Hospital', 'N/A')).toBe('Bir Hospital');
    expect(formatNameWithDistrict('Bir Hospital', '  ')).toBe('Bir Hospital');
    expect(formatNameWithDistrict('Bir Hospital', null)).toBe('Bir Hospital');
  });
});
