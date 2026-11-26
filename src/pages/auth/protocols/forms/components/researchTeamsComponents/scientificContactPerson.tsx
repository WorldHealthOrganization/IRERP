import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Paper, rem, Stack, Text } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';

import {
  RESEARCH_TEAM_CONTACT_CHOICES,
  RESEARCH_TEAM_MEMBER_ROLE,
} from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import UserProfile from '@components/UserProfile';
import { UseFormReturnType } from '@mantine/form';
import { useSelector } from 'react-redux';
import ResearchTeamFields from './components/researchTeamFields';
import SelectContact from './components/SelectContact';
import ContactOptionSelector from './ContactOptionSelector';

const { useProtocolFormContext } = protocolForm;

export default function ScientificContactPersonFields() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  return (
    <ReduxFormGroupField
      reference="scientific_contact_person"
      reduxState={research_team}
      label={
        <Text fw={600}>
          <Translation tkey="protocols.steps.researchTeams.scientificContactPerson.title" />
          <span className="required-asterisk">*</span>
        </Text>
      }
    >
      <Stack gap="xs">
        <Text fz="xs" c="dimmed">
          <Translation tkey="protocols.steps.researchTeams.scientificContactPerson.description" />
        </Text>
        <Paper bg="gray.0" p={rem(16)}>
          <Stack>
            <ContactOptionSelector
              formKey="team_scientific_contact_person"
              contactType="scientific"
              key="scientific-contact"
            />

            {form.getValues().research_team.team_scientific_contact_person ===
              RESEARCH_TEAM_CONTACT_CHOICES.USE_PI_DETAILS && (
              <SelectContact
                type="pi"
                formType="scientific"
                value={
                  form.getValues().research_team?.scientific_contact_person
                    ?.email as string
                }
              />
            )}
            {form.getValues().research_team.team_scientific_contact_person ===
              RESEARCH_TEAM_CONTACT_CHOICES.USE_CO_DETAILS && (
              <SelectContact
                type="co_pi"
                formType="scientific"
                value={
                  form.getValues().research_team?.scientific_contact_person
                    ?.email as string
                }
              />
            )}

            {form.getValues().research_team.team_scientific_contact_person ===
              RESEARCH_TEAM_CONTACT_CHOICES.ENTER_MANUALLY && (
              <ResearchTeamFields
                formPrefix={`research_team.${RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON}`}
              />
            )}
            {form.getValues().research_team.scientific_contact_person
              ?.is_user &&
              form.getValues().research_team.scientific_contact_person
                ?.email && (
                <UserProfile
                  user={
                    form.getValues().research_team.scientific_contact_person
                      ?.profile
                  }
                />
              )}
            <ReduxFormField
              id="research_team.contact_consent"
              reference="contact_consent"
              reduxState={research_team}
              type="switch"
              label={
                <Translation tkey="protocols.steps.researchTeams.scientificContactPerson.switch.label" />
              }
              {...form.getInputProps('research_team.contact_consent', {
                type: 'checkbox',
              })}
            />
          </Stack>
        </Paper>
      </Stack>
    </ReduxFormGroupField>
  );
}
