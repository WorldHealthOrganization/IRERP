import { Button, Fieldset, Flex, Paper, Stack, Text } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';

import UserProfile from '@/components/UserProfile';
import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import { UseFormReturnType } from '@mantine/form';
import { IconPlus } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { ResearchTeamMemberValue } from '../../constants';
import { ConflictOfInterest } from './components/conflictOfInterest';
import RemoveMemberButton from './components/RemoveMemberButton';
import ResearchTeamFields from './components/researchTeamFields';
import { useDynamicFormList } from './utils/addRemove';

const { useProtocolFormContext } = protocolForm;

export default function CoInvestigatorsForm() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const coInvestigator = RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR;
  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  const {
    addItem: addcoInvestigatorsFields,
    removeItem: removecoInvestigatorsFields,
  } = useDynamicFormList({
    form,
    fieldPath: `research_team.${coInvestigator}`,
    defaultItem: ResearchTeamMemberValue,
  });

  function getCoInvestigator(index: number) {
    return form.getValues().research_team?.[coInvestigator]?.[index];
  }

  function getCoInvestigators() {
    return form.getValues().research_team?.[coInvestigator] || [];
  }

  return (
    <ReduxFormGroupField
      reference="co_investigator"
      reduxState={research_team}
      label={
        <Text fz="body_m" fw={600}>
          <Translation
            tkey="protocols.steps.researchTeams.coInvestigator.title"
            // @ts-expect-error ts(2769)
            components={{
              Text: <Text fz="caption_l" component="span" c="dimmed" />,
            }}
          />
        </Text>
      }
    >
      <Stack gap="xs">
        <Text fz="xs" c="dimmed">
          <Translation tkey="protocols.steps.researchTeams.coInvestigator.description" />
        </Text>
        <Paper bg={'gray.0'} p={'xs'}>
          <Fieldset>
            {getCoInvestigators().map((v: unknown, index: number, arr) => {
              return (
                <Paper
                  key={index}
                  pos="relative"
                  p={'md'}
                  radius="xl"
                  bg={'gray.1'}
                  mb="md"
                >
                  {arr.length > 1 && (
                    <Text fz="lg" mb="xs">
                      Co-Investigator {index + 1}
                    </Text>
                  )}
                  <Stack gap={3}>
                    <RemoveMemberButton
                      handleRemove={() => removecoInvestigatorsFields(index)}
                    />
                    <ResearchTeamFields
                      formPrefix={`research_team.${coInvestigator}.${index}`}
                      isSystemUserOnly
                    />
                    <Paper p={'xs'} bg={'gray.1'}>
                      <Paper>
                        {getCoInvestigator(index)?.is_user &&
                          getCoInvestigator(index)?.email && (
                            <UserProfile
                              user={(v as { profile: ID })?.profile}
                              containerProps={{
                                bg: 'gray.0',
                                withBorder: true,
                              }}
                            />
                          )}
                      </Paper>
                      <ConflictOfInterest
                        fieldKey={`research_team.${[coInvestigator]}.${index}`}
                      />
                    </Paper>
                  </Stack>
                </Paper>
              );
            })}
          </Fieldset>
          <Flex>
            <Button
              variant="default"
              fz="caption_l"
              fw="500"
              leftSection={<IconPlus size={18} />}
              onClick={addcoInvestigatorsFields}
            >
              {/* Add Co-Investigators */}
              <Translation tkey="protocols.steps.researchTeams.coInvestigator.inputs.addBtn" />
            </Button>
          </Flex>
        </Paper>
      </Stack>
    </ReduxFormGroupField>
  );
}
