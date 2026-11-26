import { formatInstitutionName } from '@utils/irc.utils';
import { IProtocolForm } from '@/interface/protocol.interface';
import { Institution } from '@/validations/institution.validation';
import { UserOrManualSchema } from '@/validations/protocol/researchTeamAndContact.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { ActionIcon, Flex, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconX } from '@tabler/icons-react';
import valueExtractor from '@utils/valueExtractor';
import { useMemo } from 'react';

const { useProtocolFormContext } = protocolFormContext;

function AffiliationItem({
  affiliation,
  formPrefix,
  index,
}: {
  // @ts-expect-error fix later
  affiliation?: UserOrManualSchema['affiliation'][number];
  formPrefix: string;
  index: number;
}) {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  return (
    <Flex align="start" gap="sm">
      <FormElements
        type="text"
        placeholder="Institution Name"
        value={affiliation?.institution_name || ''}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          form.replaceListItem(`${formPrefix}.affiliations`, index, {
            institution_name: e.currentTarget.value,
            designation: form.getInputProps(
              `${formPrefix}.affiliation.${index}.designation`,
            ).value,
          });
        }}
        error={
          form.getInputProps(
            `${formPrefix}.affiliation.${index}.institution_name`,
          ).error
        }
      />
      <FormElements
        type="text"
        placeholder="Designation"
        value={affiliation?.designation || ''}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          form.replaceListItem(`${formPrefix}.affiliation`, index, {
            designation: e.currentTarget.value,
            institution_name: form.getInputProps(
              `${formPrefix}.affiliation.${index}.institution_name`,
            ).value,
          });
        }}
      />
      <ActionIcon
        size="sm"
        variant="subtle"
        className=" self-center"
        onClick={() => {
          form.removeListItem(`${formPrefix}.affiliation`, index);
        }}
      >
        <IconX />
      </ActionIcon>
    </Flex>
  );
}

interface AffiliationFieldsProps {
  formPrefix: string;
}

export default function AffiliationFields({
  formPrefix,
}: AffiliationFieldsProps) {
  const { t } = useTranslation();
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const institutions = useFetch<'get', Institution>(`/institutions/`, 'get', {
    staleTime: Infinity,
  });
  const institutionOptions =
    // @ts-expect-error fix later
    institutions.data?.data?.results?.map((institution: Institution) => ({
      // The plain name is saved; the option shows "Institute, District"
      value: String(institution.name),
      label: formatInstitutionName(institution.name, institution.city),
    })) || [];

  const affiliations = useMemo(
    () =>
      (valueExtractor(
        form.getValues(),
        `${formPrefix}.affiliation`,
        // @ts-expect-error fix later
      ) as UserOrManualSchema['affiliation']) || [],
    [form.getValues().research_team],
  );

  return (
    <Stack>
      <FormElements
        type="select"
        creatable
        searchable
        label={
          <Translation tkey="protocols.steps.researchTeams.principalInvestigator.inputs.affiliation.label" />
        }
        placeholder={t(
          'protocols.steps.researchTeams.principalInvestigator.inputs.affiliation.placeholder',
        )}
        data={institutionOptions}
        onChange={(value: string) => {
          form.insertListItem(`${formPrefix}.affiliation`, {
            institution_name: value,
            designation: '',
          });
        }}
        error={form.getInputProps(`${formPrefix}.affiliation`).error}
      />
      <Stack py="md">
        {affiliations?.map(
          // @ts-expect-error fix later
          (_: UserOrManualSchema['affiliation'][number], index: number) => (
            <AffiliationItem
              key={index}
              affiliation={_}
              formPrefix={formPrefix}
              index={index}
            />
          ),
        )}
      </Stack>
    </Stack>
  );
}
