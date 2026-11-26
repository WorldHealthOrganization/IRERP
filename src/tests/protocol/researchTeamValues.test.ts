import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { IResearchTeamAndContactInfo } from '@/interface/protocol.interface';
import { getResearchTeamValues } from '@pages/auth/protocols/utils/researchTeams.utils';
import { describe, expect, it } from 'vitest';

const affiliation = {
  institution_name: 'Bir Hospital',
  district: 'Kathmandu',
  working_status: 'faculty',
  designation: 'Professor',
  department: 'Medicine',
};

const data = {
  members: [
    {
      type: RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR,
      profile: 5,
      email: 'pi@example.com',
      nationality: 'Nepali',
      first_name: 'Pi',
      last_name: 'Tester',
      affiliation: [affiliation],
    },
  ],
} as unknown as IResearchTeamAndContactInfo;

// `affiliation` is not part of the member type, so read it through a cast.
const piAffiliation = (type: 'form' | 'view') =>
  (
    getResearchTeamValues(data, { protocol: 1, type })[
      RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR
    ]?.[0] as { affiliation?: unknown } | undefined
  )?.affiliation;

describe('getResearchTeamValues', () => {
  it('keeps current status, designation and district for the view', () => {
    expect(piAffiliation('view')).toEqual([affiliation]);
  });

  it('keeps only the form fields for the form', () => {
    expect(piAffiliation('form')).toEqual([
      { institution_name: 'Bir Hospital', designation: 'Professor' },
    ]);
  });
});
