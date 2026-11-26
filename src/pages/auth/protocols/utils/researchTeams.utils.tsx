import {
  RESEARCH_TEAM_CONTACT_CHOICES,
  RESEARCH_TEAM_MEMBER_ROLE,
} from '@/constants/protocols';
import {
  IResearchTeamAndContactInfo,
  TResearchTeamAndContactForm,
} from '@/interface/protocol.interface';
import { UserOrManualSchema } from '@/validations/protocol/researchTeamAndContact.validation';
import { deepCopy } from '@utils/objectUtils';
import { produce } from 'immer';
import { protocolInitialValues } from '../forms/constants';

export function getResearchTeamValues(
  data: IResearchTeamAndContactInfo | null | undefined,
  { protocol, type = 'form' }: { protocol: ID; type?: 'form' | 'view' },
): TResearchTeamAndContactForm {
  if (!data)
    return { protocol, id: protocol, ...protocolInitialValues.research_team };
  return produce(
    deepCopy(data) as unknown as TResearchTeamAndContactForm,
    (draft) => {
      draft.protocol = protocol;
      draft.id = protocol;
      if (draft.role) {
        draft.role = String(draft.role);
      }
      if (!draft.role && draft.role_other) {
        draft.role = 'OTHER';
      }
      if (draft.academic_degree) {
        draft.academic_degree = String(draft.academic_degree);
      }
      draft.is_student_research = data?.is_student_research ? 'true' : 'false';
      draft.student_institution_country = data?.student_institution_country
        ? String(data?.student_institution_country)
        : null;
      const members =
        data?.members?.map((member) => ({
          ...member,
          is_user: member?.profile ? true : false,
          profile: member?.profile ? (String(member?.profile) as ID) : null,
          // @ts-expect-error fix later
          ...(member?.affiliation && type === 'form'
            ? {
                // @ts-expect-error fix later
                affiliation: member?.affiliation?.map((aff) => ({
                  institution_name: aff?.institution_name,
                  designation: aff?.designation,
                })),
              }
            : {}),
        })) || [];
      const supervisors = members?.filter((member) => {
        return member.type === RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS;
      });
      const pi = members?.filter((member) => {
        return member.type === RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR;
      });
      const copi = members?.filter((member) => {
        return (
          member.type === RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR
        );
      });
      const coinvestigators = members?.filter((member) => {
        return member.type === RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR;
      });
      const publicContact =
        members?.find((member) => {
          return (
            member.type === RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON
          );
        }) || null;
      const scientificContact =
        members?.find((member) => {
          return (
            member.type === RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON
          );
        }) || null;

      draft[RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS] = [
        ...supervisors,
      ] as unknown as TResearchTeamAndContactForm[RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS];
      draft[RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR] =
        type === 'form'
          ? (pi as unknown as UserOrManualSchema[]).filter(
              (member) =>
                member.email &&
                member.nationality &&
                member.first_name &&
                member.last_name,
            )
          : (pi as unknown as UserOrManualSchema[]);
      draft[RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR] =
        copi as unknown as UserOrManualSchema[];
      draft[RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR] =
        coinvestigators as unknown as UserOrManualSchema[];
      draft[RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON] =
        publicContact as unknown as UserOrManualSchema;
      draft[RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON] =
        scientificContact as unknown as UserOrManualSchema;
      if ('members' in draft) {
        delete draft.members;
      }
    },
  );
}

export function transformResearchTeamsValues(
  values: TResearchTeamAndContactForm,
) {
  return produce(deepCopy(values), (draft) => {
    if (draft.role === 'OTHER') {
      draft.role = null;
    } else {
      draft.role_other = null;
    }
    const isStudentResearch = draft?.is_student_research === 'true';
    const normalizeToIdArray = (value: TResearchTeamAndContactForm) =>
      value == null
        ? []
        : Array.isArray(value)
          ? value.map((f) => f.id)
          : [value.id];
    let supervisors: TResearchTeamAndContactForm[RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS] =
      [];
    if (isStudentResearch) {
      if (draft.academic_degree === 'OTHER') {
        delete draft.academic_degree;
      }
      supervisors = (draft?.[RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS] || []).map(
        (member) => ({
          ...member,
          type_other: RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS,
          // @ts-expect-error fix later
          cv: normalizeToIdArray(member.cv),
          ethics_training: normalizeToIdArray(
            // @ts-expect-error fix later
            member.ethics_training,
          ),
        }),
      );
    } else {
      supervisors = [];
      delete draft.student_institution;
      delete draft.student_institution_country;
      delete draft.academic_degree;
      delete draft.academic_degree_other;
    }

    const pi = (
      draft?.[RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR] || []
    ).map((member) => ({
      ...member,
      type: RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR,
    }));

    const co_pis = (
      draft?.[RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR] || []
    ).map((member) => ({
      ...member,
      type: RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR,
    }));

    const coInvestigators = (
      draft?.[RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR] || []
    ).map((member) => ({
      ...member,
      type: RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR,
    }));
    const publicContact = (
      draft?.[RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON]
        ? [draft?.[RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON]]
        : []
    ).map((member) => ({
      ...member,
      type: RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON,
    }));

    const scientificContact = (
      draft?.[RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON]
        ? [draft?.[RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON]]
        : []
    ).map((member) => ({
      ...member,
      type: RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON,
    }));

    const members = [
      ...supervisors,
      ...pi,
      ...co_pis,
      ...coInvestigators,
      ...publicContact,
      ...scientificContact,
    ];

    // @ts-expect-error transforming into boolean is necessary
    draft.is_student_research = isStudentResearch;
    // @ts-expect-error members should be an array of all team members
    draft.members = members.filter((m) => {
      if (m.is_user) {
        return !!m.profile;
      } else {
        return !!m.email && !!m.first_name && !!m.last_name;
      }
    });

    delete draft[RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS];
    delete draft[RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR];
    delete draft[RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR];
    delete draft[RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR];

    if (
      draft.team_public_contact_person !==
      RESEARCH_TEAM_CONTACT_CHOICES.ENTER_MANUALLY
    ) {
      delete draft.public_contact_person;
    }

    if (
      draft.team_scientific_contact_person !==
      RESEARCH_TEAM_CONTACT_CHOICES.ENTER_MANUALLY
    ) {
      delete draft.scientific_contact_person;
    }
  });
}
