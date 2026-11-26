import {
  RESEARCH_TEAM_CONTACT_CHOICES,
  RESEARCH_TEAM_MEMBER_ROLE,
} from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import UserProfile from '@components/UserProfile';
import { Paper, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';
import ResearchTeamFields from './components/researchTeamFields';
import SelectContact from './components/SelectContact';
import ContactOptionSelector from './ContactOptionSelector';

const { useProtocolFormContext } = protocolForm;
export default function PublicContactPersonFields() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  return (
    <ReduxFormGroupField
      reference="public_contact_person"
      reduxState={research_team}
      label={
        <Text fw={600}>
          <Translation tkey="protocols.steps.researchTeams.publicContactPerson.title" />{' '}
          <span className="required-asterisk">*</span>
        </Text>
      }
    >
      <Stack gap="xs">
        <Text fz="xs" c="dimmed">
          <Translation tkey="protocols.steps.researchTeams.publicContactPerson.description" />
        </Text>
        <Paper bg="gray.0" p={rem(16)}>
          <Stack>
            <ContactOptionSelector
              formKey="team_public_contact_person"
              key="public-contact"
            />

            {form.getValues().research_team.team_public_contact_person ===
              RESEARCH_TEAM_CONTACT_CHOICES.USE_PI_DETAILS && (
              <SelectContact
                type="pi"
                value={
                  form.getValues().research_team?.public_contact_person
                    ?.email as string
                }
              />
            )}

            {form.getValues().research_team.team_public_contact_person ===
              RESEARCH_TEAM_CONTACT_CHOICES.USE_CO_DETAILS && (
              <SelectContact
                type="co_pi"
                value={
                  form.getValues().research_team?.public_contact_person
                    ?.email as string
                }
              />
            )}

            {form.getValues().research_team.team_public_contact_person ===
              RESEARCH_TEAM_CONTACT_CHOICES.ENTER_MANUALLY && (
              <ResearchTeamFields
                formPrefix={`research_team.${RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON}`}
              />
            )}
            {form.getValues().research_team.public_contact_person?.is_user &&
              form.getValues().research_team.public_contact_person?.email && (
                <UserProfile
                  user={
                    form.getValues().research_team.public_contact_person
                      ?.profile
                  }
                />
              )}
          </Stack>
        </Paper>
      </Stack>
    </ReduxFormGroupField>
  );
}
