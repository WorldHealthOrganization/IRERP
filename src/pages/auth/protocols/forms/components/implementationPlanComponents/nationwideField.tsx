import { IListReponse } from '@/interface/api.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { State } from '@/validations/address.validation';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Center, Divider, rem } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function NationwideField() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);
  const { t } = useTranslation();

  const selectedCodes: string[] =
    form.getValues().implementation_plan?.research_countries ?? [];

  const countryId = selectedCodes[0];

  const province = useFetch<'get', IListReponse<State>>(
    '/states/',
    'get',
    { enabled: !!countryId },
    `country_id=${countryId}&limit=all`,
  );

  const provinceOptions = useMemo(() => {
    return (
      province?.data?.data?.results
        ?.filter((p) => p?.id && p?.name)
        .map((p) => ({
          value: String(p.id),
          label: p.name,
        }))

        .sort((a, b) => a.label.localeCompare(b.label)) || []
    );
  }, [province]);

  form.watch('implementation_plan.nationwide_site', ({ value }) => {
    if (value === 'nationwide') {
      form.setFieldValue('implementation_plan.provinces', []);
    }
  });

  const isStudentResearch =
    form.getValues().research_team?.is_student_research === 'true';

  useEffect(() => {
    if (isStudentResearch) {
      form.setFieldValue(
        'implementation_plan.research_implementation_type',
        'through_research_institutions',
      );
    }
  }, [isStudentResearch]);

  return (
    <>
      <ReduxFormField
        reduxState={implementation_plan}
        reference="nationwide_site"
        id="nationwide_site"
        type="segmented"
        label={
          <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.nationWide.label" />
        }
        description={
          <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.nationWide.desc" />
        }
        mb={rem(16)}
        classNames={{
          root: 'mt-3',
        }}
        data={[
          {
            value: 'nationwide',
            label: (
              <Center style={{ gap: 10 }}>
                Nationwide
                {form.getValues().implementation_plan?.nationwide_site ===
                  'nationwide' && <IconCheck />}
              </Center>
            ),
          },
          {
            value: 'nationwide_random',
            label: (
              <Center style={{ gap: 10 }}>
                Nationwide with randomly chosen provinces
                {form.getValues().implementation_plan?.nationwide_site ===
                  'nationwide_random' && <IconCheck />}
              </Center>
            ),
          },
          {
            value: 'particular_province',
            label: (
              <Center style={{ gap: 10 }}>
                Not Nationwide
                {form.getValues().implementation_plan?.nationwide_site ===
                  'particular_province' && <IconCheck />}
              </Center>
            ),
          },
        ]}
        {...form.getInputProps('implementation_plan.nationwide_site')}
      />

      {['nationwide_random', 'particular_province'].includes(
        form.getValues().implementation_plan?.nationwide_site as string,
      ) && (
        <>
          <ReduxFormField
            reduxState={implementation_plan}
            reference="provinces"
            id="provinces"
            type="multi-select"
            clearable
            searchable
            label={
              <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.province.label" />
            }
            placeholder={t(
              'protocols.steps.implementationPlan.researchSites.inputs.province.placeholder',
            )}
            description={
              <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.province.desc" />
            }
            data={provinceOptions}
            {...form.getInputProps('implementation_plan.provinces')}
            classNames={{
              pill: 'bg-[--mantine-color-blue-1] text-[--mantine-color-blue-10]',
              inputField: 'block',
              pillsList: '!flex-row',
            }}
          />
        </>
      )}
      {!isStudentResearch && (
        <>
          <Divider my={rem(16)} />
          <ReduxFormField
            reduxState={implementation_plan}
            reference="research_implementation_type"
            id="research_implementation_type"
            type="segmented"
            label=" How is research being implemented? "
            mb={rem(16)}
            classNames={{
              root: 'mt-3',
            }}
            data={[
              {
                value: 'through_research_institutions',
                label: (
                  <Center style={{ gap: 10 }}>
                    Through Research Institution(s)
                    {form.getValues().implementation_plan
                      ?.research_implementation_type ===
                      'through_research_institutions' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'as_an_independent_researcher',
                label: (
                  <Center style={{ gap: 10 }}>
                    As an Independent Researcher
                    {form.getValues().implementation_plan
                      ?.research_implementation_type ===
                      'as_an_independent_researcher' && <IconCheck />}
                  </Center>
                ),
              },
            ]}
            {...form.getInputProps(
              'implementation_plan.research_implementation_type',
            )}
          />
        </>
      )}
      {form.getValues().implementation_plan?.research_implementation_type ===
        'as_an_independent_researcher' && (
        <>
          <Divider my={rem(16)} />
          <ReduxFormField
            reduxState={implementation_plan}
            reference="research_implementation_place"
            id="research_implementation_place"
            type="segmented"
            label=" Where is research being done?"
            mb={rem(16)}
            classNames={{
              root: 'mt-3',
            }}
            data={[
              {
                value: 'community',
                label: (
                  <Center style={{ gap: 10 }}>
                    Community
                    {form.getValues().implementation_plan
                      ?.research_implementation_place === 'community' && (
                      <IconCheck />
                    )}
                  </Center>
                ),
              },
              {
                value: 'hospital',
                label: (
                  <Center style={{ gap: 10 }}>
                    Hospital/Institution
                    {form.getValues().implementation_plan
                      ?.research_implementation_place === 'hospital' && (
                      <IconCheck />
                    )}
                  </Center>
                ),
              },
            ]}
            {...form.getInputProps(
              'implementation_plan.research_implementation_place',
            )}
          />
        </>
      )}
    </>
  );
}
