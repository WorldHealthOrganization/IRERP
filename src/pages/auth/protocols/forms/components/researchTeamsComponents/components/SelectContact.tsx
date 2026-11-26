import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { UserOrManualSchema } from '@/validations/protocol/researchTeamAndContact.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { prettyJoin } from '@utils/stringUtils';
import { useMemo } from 'react';

interface SelectContactProps {
  type?: 'pi' | 'co_pi';
  formType?: 'scientific' | 'public';
  value?: string;
}

const { useProtocolFormContext } = protocolFormContext;

export default function SelectContact({
  type,
  formType = 'public',
  value,
}: SelectContactProps) {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const options = useContactPersonOptions({ form, type });

  return (
    <FormElements
      id={`research_team.${formType === 'scientific' ? `${RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON}.profile` : `${RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON}.profile`}`}
      type="select"
      allowDeselect={false}
      placeholder={
        type === 'pi'
          ? 'Use the Principal Investigator details previously selected'
          : 'Use one of the Co-PIs/Co-Investigators details previously selected'
      }
      label={
        <Translation
          tkey={`protocols.steps.researchTeams.scientificContactPerson.inputs.investigator.${type === 'pi' ? 'piLabel' : 'copiLabel'}`}
        />
      }
      value={value}
      data={options}
      // @ts-expect-error fix later
      onChange={(
        _value: string,
        option: UserOrManualSchema & {
          type: RESEARCH_TEAM_MEMBER_ROLE;
          id: ID;
          value: string;
          label: string;
        },
      ) => {
        const contact: UserOrManualSchema & {
          id?: ID;
          value?: string;
          label?: string;
        } = { ...option };
        delete contact.id;
        delete contact.value;
        delete contact.label;
        const key =
          formType === 'public'
            ? RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON
            : RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON;

        form.setFieldValue(`research_team.${key}`, { ...contact, type: key });
      }}
    />
  );
}

function useContactPersonOptions({
  form,
  type = 'pi',
}: {
  form: UseFormReturnType<IProtocolForm>;
  type?: 'pi' | 'co_pi';
}) {
  const options = useMemo(() => {
    let opts: (UserOrManualSchema & { type: RESEARCH_TEAM_MEMBER_ROLE })[] = [];
    if (type === 'pi') {
      const pi = (
        form.getValues().research_team?.[
          RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR
        ] as UserOrManualSchema[]
      ).map((user) => {
        return {
          ...user,
          type: RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR,
        };
      });
      opts = pi;
    }

    if (type === 'co_pi') {
      const co_pis = (
        form.getValues().research_team?.[
          RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR
        ] as UserOrManualSchema[]
      ).map((user) => {
        return {
          ...user,
          type: RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR,
        };
      });
      const co_investigators = (
        form.getValues().research_team?.[
          RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR
        ] as UserOrManualSchema[]
      ).map((user) => {
        return {
          ...user,
          type: RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR,
        };
      });

      opts = [...co_pis, ...co_investigators];
    }

    const seen = new Set<string>();
    return opts
      .filter((user) => {
        if (!user || !user.email) return false;
        return true;
      })
      .map((user: UserOrManualSchema & { type: RESEARCH_TEAM_MEMBER_ROLE }) => {
        return {
          ...user,
          value: user?.email as string,
          label: prettyJoin(
            user?.first_name,
            user?.middle_name,
            user?.last_name,
          ),
          type: user.type,
        };
      })
      .filter((option) => {
        if (!option.value || seen.has(option.value)) return false;
        seen.add(option.value);
        return true;
      });
  }, [
    form.getValues().research_team?.[
      RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR
    ],
    form.getValues().research_team?.[
      RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR
    ],
    form.getValues().research_team?.[RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR],
    type,
  ]);

  return options;
}
