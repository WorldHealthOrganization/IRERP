import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TUser } from '@/validations/user.validation';
import ReduxFormField from '@components/Form/ReduxFormField';
import { useUserSearch } from '@components/userSearch/UserSearchContext';
import useTranslation from '@hooks/useTranslation';
import { useUserQuery } from '@hooks/useUserQuery';
import { rem } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import useProtocolRole, {
  PROTOCOL_ROLES,
} from '@pages/auth/protocols/hooks/useProtocolRole';
import { deepCopy } from '@utils/objectUtils';
import { useSelector } from 'react-redux';
import { ResearchTeamMemberValue } from '../../constants';

const { useProtocolFormContext } = protocolForm;
export default function ResearchRoleSelector() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.researchTeams.researchRoleSelector',
  });
  const userData = useUserQuery();
  const { handleSelectUser } = useUserSearch();

  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  const {
    api: [roleOptions, { isLoading }],
    isPiRole,
    getRoleKey,
    showOtherRoleField,
  } = useProtocolRole();

  form.watch('research_team.role', ({ value, previousValue }) => {
    if (isPiRole(previousValue) && !isPiRole(value)) {
      form.replaceListItem(
        `research_team.${RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR}`,
        0,
        deepCopy(ResearchTeamMemberValue),
      );
    }

    const isCoInvestigator = (role: unknown) =>
      getRoleKey(role) === PROTOCOL_ROLES.CO_INVESTIGATOR;

    if (isCoInvestigator(previousValue) && !isCoInvestigator(value)) {
      const coInvestigators =
        form.getValues().research_team?.[
          RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR
        ] || [];
      const userIndex = coInvestigators.findIndex(
        (m) => m.profile === userData.data?.data?.id,
      );
      if (userIndex !== -1) {
        form.removeListItem(
          `research_team.${RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR}`,
          userIndex,
        );
      }
    }

    if (isPiRole(value)) {
      form.replaceListItem(
        `research_team.${RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR}`,
        0,
        deepCopy({
          ...ResearchTeamMemberValue,
          profile: userData.data?.data?.id as ID,
          is_user: true,
          nationality: userData?.data?.data?.nationality,
          email: userData?.data?.data?.email,
          first_name: userData?.data?.data?.first_name,
          last_name: userData?.data?.data?.last_name,
          phone: userData?.data?.data?.phone_number,
        }),
      );
      handleSelectUser(userData?.data?.data as TUser);
      form.setFieldValue('research_team.public_contact_person', null);
      form.setFieldValue('research_team.scientific_contact_person', null);
    } else if (isCoInvestigator(value)) {
      const coInvestigators =
        form.getValues().research_team?.[
          RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR
        ] || [];
      const isAlreadyInList = coInvestigators.some(
        (m) => m.profile === userData.data?.data?.id,
      );

      if (!isAlreadyInList) {
        form.insertListItem(
          `research_team.${RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR}`,
          deepCopy({
            ...ResearchTeamMemberValue,
            profile: userData.data?.data?.id as ID,
            is_user: true,
            nationality: userData?.data?.data?.nationality,
            email: userData?.data?.data?.email,
            first_name: userData?.data?.data?.first_name,
            last_name: userData?.data?.data?.last_name,
            phone: userData?.data?.data?.phone_number,
          }),
        );
      }
      handleSelectUser(userData?.data?.data as TUser);
      form.setFieldValue('research_team.public_contact_person', null);
      form.setFieldValue('research_team.scientific_contact_person', null);
    } else {
      form.setFieldValue('research_team.is_principal_investigator', 'false');
    }
  });

  return (
    <>
      <ReduxFormField
        reference="role"
        reduxState={research_team}
        id="research_team.role"
        type="select"
        withAsterisk
        label={t('inputs.rolePurposed.label')}
        placeholder={t('inputs.rolePurposed.placeholder')}
        description={t('inputs.rolePurposed.description')}
        data={roleOptions?.concat({
          value: 'OTHER',
          label: 'Other',
          key: 'OTHER',
        })}
        loading={isLoading}
        {...form.getInputProps('research_team.role')}
        mb={rem(16)}
      />
      {showOtherRoleField() && (
        <ReduxFormField
          reference="role_other"
          reduxState={research_team}
          id="research_team.role_other"
          type="text"
          placeholder={t('inputs.rolePurposeOther.placeholder')}
          label={t('inputs.rolePurposeOther.label')}
          {...form.getInputProps('research_team.role_other')}
          mb={rem(16)}
        />
      )}
    </>
  );
}
