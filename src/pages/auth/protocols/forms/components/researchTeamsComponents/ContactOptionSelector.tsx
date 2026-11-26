import {
  RESEARCH_TEAM_CONTACT_CHOICES,
  RESEARCH_TEAM_CONTACT_OPTIONS,
} from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import { useUserQuery } from '@hooks/useUserQuery';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { deepCopy } from '@utils/objectUtils';
import { useSelector } from 'react-redux';
import { ResearchTeamMemberValue } from '../../constants';

const { useProtocolFormContext } = protocolFormContext;

export default function ContactOptionSelector({
  formKey,
  contactType = 'public',
}: {
  formKey: string;
  contactType?: 'public' | 'scientific';
}) {
  const user = useUserQuery();

  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  const contactPersonKey = `research_team.${contactType === 'public' ? 'public_contact_person' : 'scientific_contact_person'}`;

  return (
    <ReduxFormField
      containerClassName="p-0"
      id={`research_team.${formKey}`}
      key={`research_team.${formKey}`}
      type="select"
      allowDeselect={false}
      reference={formKey}
      reduxState={research_team}
      description=""
      label=""
      placeholder="Enter different contact"
      data={RESEARCH_TEAM_CONTACT_OPTIONS}
      // @ts-expect-error fix later
      value={form.getValues().research_team[formKey]}
      onChange={(value: string) => {
        form.setFieldValue(`research_team.${formKey}`, value);
        switch (value) {
          case RESEARCH_TEAM_CONTACT_CHOICES.USE_MY_DETAILS:
            form.setFieldValue(contactPersonKey, {
              ...ResearchTeamMemberValue,
              is_user: true,
              profile: user?.data?.data?.id,
              email: user?.data?.data?.email,
              phone: user?.data?.data?.phone_number,
              first_name: user?.data?.data?.first_name,
              last_name: user?.data?.data?.last_name,
              middle_name: user?.data?.data?.middle_name,
              nationality: user?.data?.data?.nationality,
            });
            break;
          case RESEARCH_TEAM_CONTACT_CHOICES.ENTER_MANUALLY:
            form.setFieldValue(
              contactPersonKey,
              deepCopy(ResearchTeamMemberValue),
            );
            break;
          default:
            form.setFieldValue(contactPersonKey, null);
            break;
        }
      }}
    />
  );
}
