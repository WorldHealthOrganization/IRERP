import UserProfile from '@/components/UserProfile';
import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import { useUserSearch } from '@components/userSearch/UserSearchContext';
import useTranslation from '@hooks/useTranslation';
import { Button, Fieldset, Flex, Paper, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconPlus } from '@tabler/icons-react';
import { deepCopy } from '@utils/objectUtils';
import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { SupervisorValue } from '../../constants';
import { ConflictOfInterest } from './components/conflictOfInterest';
import RemoveMemberButton from './components/RemoveMemberButton';
import ResearchTeamFields from './components/researchTeamFields';

const { useProtocolFormContext } = protocolForm;

export default function SupervisorForm() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const supervisor = RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS;
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.researchTeams.supervisor',
  });
  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  const { removeSelectedUser } = useUserSearch();

  const addSupervisorFields = () => {
    form.insertListItem(
      `research_team.${[supervisor]}`,
      deepCopy(SupervisorValue),
    );
  };

  useEffect(() => {
    if (!form.getValues().research_team?.[supervisor]?.length) {
      addSupervisorFields();
    }
  }, [form.getValues().research_team?.[supervisor]]);

  const removeSupervisorFields = useCallback(
    (index: number) => {
      removeSelectedUser(
        form.getValues().research_team?.[supervisor]?.[index]?.profile || '',
      );
      form.removeListItem(`research_team.${[supervisor]}`, index);
    },
    [
      form.getValues().research_team?.[supervisor],
      removeSelectedUser,
      form,
      supervisor,
    ],
  );
  return (
    <ReduxFormGroupField
      reference="supervisor"
      reduxState={research_team}
      label={
        <Text fz="body_m" fw={600}>
          {t('title')}
        </Text>
      }
    >
      <Stack gap="xs">
        <Text fz="xs" c="dimmed">
          {t('description')}
        </Text>

        <Paper bg={'gray.0'} p="md" radius="md">
          <Fieldset>
            {(form.getValues().research_team?.[supervisor] ?? []).map(
              (v: unknown, index: number, arr) => {
                return (
                  <Paper
                    key={index}
                    pos="relative"
                    bg={'gray.1'}
                    radius="xl"
                    p="xs"
                    mb="md"
                  >
                    {arr.length > 1 && (
                      <Text fz="lg" mb="xs">
                        Supervisor {index + 1}
                      </Text>
                    )}
                    <Stack>
                      <RemoveMemberButton
                        handleRemove={() => removeSupervisorFields(index)}
                      />

                      {!form.getValues()?.research_team?.[supervisor]?.[index]
                        .profile && (
                        <ResearchTeamFields
                          formPrefix={`research_team.${[supervisor]}.${index}`}
                          isSupervisor={true}
                        />
                      )}
                      {form.getValues()?.research_team?.[supervisor]?.[index]
                        .profile && (
                        <UserProfile user={(v as { profile: ID })?.profile} />
                      )}

                      {!form.getValues()?.research_team?.[supervisor]?.[index]
                        .profile && (
                        <>
                          <ReduxFormField
                            type="file"
                            label="CV of Supervisor"
                            id={`research_team.${[supervisor]}.${index}.file_cv`}
                            description="Upload a scanned or digital copy of your cv."
                            reference={`research_team.supervisor.${index}.file_cv`}
                            reduxState={research_team}
                            DropzoneProps={{
                              accept: {
                                'application/pdf':
                                  ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                                'application/msword':
                                  ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                              },
                            }}
                            {...form.getInputProps(
                              `research_team.${[supervisor]}.${index}.cv`,
                            )}
                            buttonContent="Upload CV"
                          />
                          <ReduxFormField
                            type="file"
                            label="Ethics Training"
                            id={`research_team.${[supervisor]}.${index}.training_certificates`}
                            description="Upload a scanned or digital copy of your ethics training."
                            reference="training_certificates"
                            reduxState={research_team}
                            DropzoneProps={{
                              accept: {
                                'application/pdf':
                                  ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                                'application/msword':
                                  ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                              },
                            }}
                            {...form.getInputProps(
                              `research_team.${[supervisor]}.${index}.ethics_training`,
                            )}
                            buttonContent="Upload Ethics Training Certificate"
                          />
                          <ConflictOfInterest
                            fieldKey={`research_team.${[supervisor]}.${index}`}
                          />
                        </>
                      )}
                    </Stack>
                  </Paper>
                );
              },
            )}
          </Fieldset>

          <Flex>
            <Button
              variant="default"
              fz="caption_l"
              fw="500"
              leftSection={<IconPlus size={18} />}
              onClick={addSupervisorFields}
              disabled={
                (form.getValues()?.research_team?.[supervisor] || [])?.length >=
                3
              }
            >
              Add supervisor
            </Button>
          </Flex>
        </Paper>
      </Stack>
    </ReduxFormGroupField>
  );
}
