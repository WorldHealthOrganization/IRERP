import UserProfile from '@/components/UserProfile';
import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import {
  Button,
  Fieldset,
  Group,
  Paper,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconPlus } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { ConflictOfInterest } from './components/conflictOfInterest';
import RemoveMemberButton from './components/RemoveMemberButton';
import ResearchTeamFields from './components/researchTeamFields';
import { useDynamicFormList } from './utils/addRemove';

const { useProtocolFormContext } = protocolForm;

export default function CoPiForm() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const copi = RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR;
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.researchTeams.coPi',
  });
  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  const coPiDefaultValues = {
    is_user: false,
    email: '',
    phone: '',
    first_name: '',
    middle_name: '',
    last_name: '',
    affiliations: [],
    nationality: '',
    has_conflict_of_interest: 'no',
    declaration_of_coi: '',
  };

  const { addItem: addCoPiFields, removeItem: removeCoPiFields } =
    useDynamicFormList({
      form,
      fieldPath: `research_team.${copi}`,
      defaultItem: coPiDefaultValues,
    });

  return (
    <ReduxFormGroupField
      reference="co_principal_investigator"
      reduxState={research_team}
      label={
        <Text fz="body_m" fw={600}>
          <Translation
            tkey="protocols.steps.researchTeams.coPi.title"
            // @ts-expect-error - ignore
            components={{
              Text: <Text component="span" c="dimmed" fz="caption_l" />,
            }}
          />
        </Text>
      }
    >
      <Stack gap="xs">
        <Text fz="xs" c="dimmed">
          {t('description')}
        </Text>

        <Paper>
          <Stack gap={rem(0)}>
            <Fieldset>
              {(form.getValues().research_team?.[copi] ?? []).map(
                (v: unknown, index: number, arr) => {
                  return (
                    <Paper
                      key={'copi-' + index}
                      pos="relative"
                      bg="gray.0"
                      radius="xl"
                      p="md"
                      mb="md"
                    >
                      {arr.length > 1 && (
                        <Text fz="lg" mb="xs">
                          Co-Pi {index + 1}
                        </Text>
                      )}
                      <RemoveMemberButton
                        handleRemove={() => removeCoPiFields(index)}
                      />

                      <ResearchTeamFields
                        formPrefix={`research_team.${copi}.${index}`}
                        isSystemUserOnly
                      />
                      {form.getValues()?.research_team?.[copi]?.[index]
                        .is_user && (
                        <UserProfile user={(v as { profile: ID })?.profile} />
                      )}
                      <ConflictOfInterest
                        fieldKey={`research_team.${[copi]}.${index}`}
                      />
                    </Paper>
                  );
                },
              )}
            </Fieldset>
            <Group>
              <Button
                variant="default"
                fz="caption_l"
                fw="500"
                leftSection={<IconPlus size={18} />}
                onClick={addCoPiFields}
              >
                <Translation tkey="protocols.steps.researchTeams.coPi.inputs.addBtn" />
              </Button>
            </Group>
          </Stack>
        </Paper>
      </Stack>
    </ReduxFormGroupField>
  );
}
