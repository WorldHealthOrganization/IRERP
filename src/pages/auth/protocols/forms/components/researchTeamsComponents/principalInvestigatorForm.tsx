import UserProfile from '@/components/UserProfile';
import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { UserOrManualSchema } from '@/validations/protocol/researchTeamAndContact.validation';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import { useUserSearch } from '@components/userSearch/UserSearchContext';
import useTranslation from '@hooks/useTranslation';
import { Button, Flex, Paper, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import useNationalityCheck from '@pages/auth/protocols/hooks/useNationalityCheck';
import { IconPlus } from '@tabler/icons-react';
import { deepCopy } from '@utils/objectUtils';
import valueExtractor from '@utils/valueExtractor';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { ResearchTeamMemberValue } from '../../constants';
import { ConflictOfInterest } from './components/conflictOfInterest';
import RemoveMemberButton from './components/RemoveMemberButton';
import ResearchTeamFields from './components/researchTeamFields';

const { useProtocolFormContext } = protocolFormContext;
const piKey = RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR;

export default function PrincipalInvestigatorForm() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.researchTeams.principalInvestigator',
  });
  const { shouldPiBeNational } = useNationalityCheck();
  const { removeSelectedUser } = useUserSearch();
  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  const getPi = useCallback(
    (index: number, form: UseFormReturnType<IProtocolForm>) =>
      valueExtractor(
        form.getValues(),
        `research_team.${piKey}.${index}`,
      ) as UserOrManualSchema,
    [form.getValues()],
  );

  const getPis = useCallback(() => {
    const pis = form.getValues().research_team[piKey];
    if (pis && Array.isArray(pis)) return pis;
    return [];
  }, [form.getValues()]);

  const publicContactPerson =
    form.getValues().research_team?.public_contact_person;
  const scientificContactPerson =
    form.getValues().research_team?.scientific_contact_person;

  function handleRemovePi(index: 0 | 1) {
    const pi = getPi(index, form);
    if (pi && 'profile' in pi && typeof pi.profile === 'string') {
      removeSelectedUser(pi.profile);
    }
    if (
      pi &&
      'profile' in pi &&
      !!pi.profile &&
      !!publicContactPerson?.profile &&
      publicContactPerson?.profile.toString() === pi.profile.toString()
    ) {
      form.setFieldValue(`research_team.public_contact_person`, null);
    }
    if (
      pi &&
      'profile' in pi &&
      !!pi.profile &&
      !!scientificContactPerson?.profile &&
      scientificContactPerson?.profile.toString() === pi.profile.toString()
    ) {
      form.setFieldValue(`research_team.scientific_contact_person`, null);
    }

    if (index === 0) {
      form.replaceListItem(
        `research_team.${piKey}`,
        index,
        deepCopy(ResearchTeamMemberValue),
      );
      form.setFieldValue(`research_team.${piKey}.0.nationality`, null);
    } else {
      form.removeListItem(`research_team.${piKey}`, 1);
    }
  }

  function handleAddAnotherPrincipalInvestigator() {
    form.insertListItem(
      `research_team.${[piKey]}`,
      deepCopy(ResearchTeamMemberValue),
      1,
    );
  }

  // ! Might need in future due to so much changes in this module
  // useEffect(() => {
  //   if (!form.getValues().research_team?.[piKey]?.length) {
  //     form.setFieldValue(`research_team.${[piKey]}`, [ResearchTeamMemberValue]);
  //   }
  //   if (shouldPiBeNational() && !form.getValues().research_team?.[piKey]?.[1]) {
  //     form.insertListItem(
  //       `research_team.${[piKey]}`,
  //       deepCopy(ResearchTeamMemberValue),
  //       1,
  //     );
  //   }
  // }, [form.getValues().research_team?.[piKey]?.length, shouldPiBeNational]);

  return (
    <ReduxFormGroupField
      reference="principal_investigator"
      reduxState={research_team}
      label={
        <Text fz="body_m" fw={600}>
          {t('title')}
        </Text>
      }
    >
      <Stack>
        <Text fz="xs" c="dimmed">
          {shouldPiBeNational()
            ? t('descriptionWhenNationalPiRequired')
            : t('description')}
        </Text>
        {piKey in form.getValues().research_team &&
          Array.isArray(form.getValues().research_team[piKey]) &&
          getPis().map((_, i: number) => (
            <Paper bg="gray.1" p="md" key={i}>
              <Flex justify="space-between" mb="xs">
                <Text fw={500}>Principal Investigator {i + 1}</Text>
                <RemoveMemberButton
                  handleRemove={() => handleRemovePi(i as 0 | 1)}
                />
              </Flex>
              <ResearchTeamFields
                formPrefix={`research_team.${[piKey]}.${i}`}
                isSystemUserOnly
              />
              {getPi(i, form)?.is_user && !!getPi(i, form)?.email && (
                <UserProfile user={getPi(i, form)?.profile} />
              )}
              {form.getValues().research_team?.[piKey]?.[i]?.email && (
                <ConflictOfInterest
                  fieldKey={`research_team.${[piKey]}.${i}`}
                />
              )}
            </Paper>
          ))}
        <Button
          variant="default"
          fz="caption_l"
          fw="500"
          leftSection={<IconPlus size={18} />}
          w="max-content"
          onClick={handleAddAnotherPrincipalInvestigator}
          disabled={getPis().length > 1}
        >
          Add Another Principal Investigator
        </Button>
      </Stack>
    </ReduxFormGroupField>
  );
}
