import { IListReponse } from '@/interface/api.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { Country } from '@/validations/address.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import UserSearch from '@components/userSearch';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import spreadOnCondition from '@utils/spreadOnCondition';
import valueExtractor from '@utils/valueExtractor';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import AffiliationFields from './AffiliationFields';

interface ResearchTeamFieldsProps {
  formPrefix?: string;
  isSupervisor?: boolean;
  isSystemUserOnly?: boolean;
}

const { useProtocolFormContext } = protocolForm;

export default function ResearchTeamFields({
  formPrefix = '',
  isSupervisor = false,
  isSystemUserOnly = false,
}: ResearchTeamFieldsProps) {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  const nationalityData = useFetch<'get', IListReponse<Country>>(
    '/countries/?limit=all',
    'get',
    {
      staleTime: Infinity,
    },
  );

  const nationalityOptions = useMemo(() => {
    const set = new Set(
      (nationalityData.data as IListReponse<Country>)?.data?.results?.map(
        (country) => country.nationality,
      ),
    );
    return Array.from(set).sort();
  }, [(nationalityData.data as IListReponse<Country>)?.data?.results]);

  const newUserFieldSets: TFieldSet[] = useMemo(
    () => [
      {
        id: 'new-user-fields',
        fields: [
          {
            id: `${formPrefix}.first_name`,
            reference: 'first_name',
            type: 'text',
            span: 6,
            withAsterisk: true,
            label: (
              <Translation tkey="protocols.steps.researchTeams.principalInvestigator.inputs.firstName.label" />
            ),
            placeholder: t(
              'protocols.steps.researchTeams.principalInvestigator.inputs.firstName.placeholder',
            ),
          },
          {
            id: `${formPrefix}.middle_name`,
            reference: 'middle_name',
            type: 'text',
            span: 6,
            label: (
              <Translation tkey="protocols.steps.researchTeams.principalInvestigator.inputs.middleName.label" />
            ),
          },
          {
            id: `${formPrefix}.last_name`,
            reference: 'last_name',
            type: 'text',
            withAsterisk: true,
            span: 12,
            label: (
              <Translation tkey="protocols.steps.researchTeams.principalInvestigator.inputs.lastName.label" />
            ),
            placeholder: t(
              'protocols.steps.researchTeams.principalInvestigator.inputs.lastName.placeholder',
            ),
          },
          {
            id: `${formPrefix}.phone`,
            reference: 'phone',
            type: 'phone',
            withAsterisk: true,
            span: 12,
            label: (
              <Translation tkey="protocols.steps.researchTeams.principalInvestigator.inputs.phone.label" />
            ),
          },
          ...(spreadOnCondition(!isSupervisor, [
            <AffiliationFields key={formPrefix} formPrefix={formPrefix} />,
          ]) as []),
          ...(spreadOnCondition(!!isSupervisor, [
            {
              id: `${formPrefix}.title`,
              reference: `title`,
              type: 'text',
              span: 12,
              withAsterisk: true,
              label: 'Title',
              placeholder: '...',
            },
          ]) as []),

          {
            type: 'select',
            id: `${formPrefix}.nationality`,
            reference: 'nationality',
            span: 12,
            withAsterisk: true,
            searchable: true,
            placeholder: t(
              'protocols.steps.researchTeams.principalInvestigator.inputs.nationality.placeholder',
            ),
            label: (
              <Translation tkey="protocols.steps.researchTeams.principalInvestigator.inputs.nationality.label" />
            ),
            data: nationalityOptions,
          },
        ],
      },
    ],
    [
      isSupervisor,
      nationalityOptions,
      formPrefix,
      valueExtractor(form.getValues(), `${formPrefix}.is_user`),
      t,
    ],
  );

  const showForm =
    !valueExtractor(form.getValues(), `${formPrefix}.is_user`) &&
    !isSystemUserOnly;

  return (
    <Stack>
      {(isSystemUserOnly
        ? !valueExtractor(form.getValues(), `${formPrefix}.email`)
        : true) && (
        <UserSearch
          id="user-search"
          key="user-search"
          searchKey="search"
          creatable={!isSystemUserOnly}
          defaultValue={
            valueExtractor(form.getValues(), `${formPrefix}.email`) || ''
          }
          inputProps={{
            placeholder: '...',
            label: 'Email',
          }}
          error={form.errors[`${formPrefix}.email`]}
          onSelect={(email, { user, isNew }) => {
            if (isNew) {
              form.setFieldValue(`${formPrefix}.email`, email);
              form.setFieldValue(`${formPrefix}.is_user`, false);
              form.setFieldValue(
                `${formPrefix}.nationality`,
                user?.nationality,
              );
            } else {
              form.setFieldValue(`${formPrefix}.is_user`, true);
              form.setFieldValue(`${formPrefix}.email`, email);
              form.setFieldValue(`${formPrefix}.profile`, String(user?.id));
              form.setFieldValue(`${formPrefix}.first_name`, user?.first_name);
              form.setFieldValue(
                `${formPrefix}.middle_name`,
                user?.middle_name,
              );
              form.setFieldValue(`${formPrefix}.last_name`, user?.last_name);
              form.setFieldValue(`${formPrefix}.phone`, user?.phone_number);
              form.setFieldValue(
                `${formPrefix}.nationality`,
                user?.nationality,
              );
              if (isSupervisor) {
                const ethicsTrainingCertificate =
                  user.training_certificates?.find(
                    (cert) => String(cert.training_certificate) === String(1),
                  );
                if (ethicsTrainingCertificate) {
                  if (Array.isArray(ethicsTrainingCertificate.files)) {
                    form.setFieldValue(
                      `${formPrefix}.ethics_training`,
                      ethicsTrainingCertificate?.files,
                    );
                  } else {
                    form.setFieldValue(`${formPrefix}.ethics_training`, [
                      ethicsTrainingCertificate?.files,
                    ]);
                  }
                }
              }
            }
          }}
        />
      )}
      {showForm && (
        <FormGenerator
          reduxState={research_team}
          form={form}
          fields={newUserFieldSets}
        />
      )}
    </Stack>
  );
}
