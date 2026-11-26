import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TDegree } from '@/validations/degree.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Center, Paper, rem, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function StudentResearchInfo() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.researchTeams.studentResearchInfo',
  });

  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  const degree = useFetch<'get', IListReponse<TDegree>>(
    '/degrees/',
    'get',
    {},
    'limit=all',
  );
  const degreeOptions = useMemo(() => {
    const options = degree?.data?.data?.results?.map((d) => ({
      value: String(d.id),
      label: String(d.name),
    }));
    return [...(options || []), { value: 'OTHER', label: 'Other' }];
  }, [degree?.data?.data?.results]);

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            span: 12,
            id: 'research_team.is_student_research',
            reference: 'is_student_research',
            type: 'segmented',
            label: '',
            description: t('inputs.isStudentResearch.description'),
            className: 'w-1/4 mt-2',
            data: [
              {
                value: 'true',
                label: (
                  <Center style={{ gap: 10 }}>
                    <Text>Yes</Text>
                    {form.getValues().research_team.is_student_research ===
                      'true' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'false',
                label: (
                  <Center style={{ gap: 10 }}>
                    <Text>No</Text>
                    {form.getValues().research_team.is_student_research ===
                      'false' && <IconCheck />}
                  </Center>
                ),
              },
            ],
          },
          ...(spreadOnCondition(
            form.getValues().research_team.is_student_research === 'true',
            [
              {
                id: 'research_team.student_institution',
                reference: 'student_institution',
                span: 12,
                type: 'text',
                withAsterisk: true,
                label: t('inputs.institution.label'),
                description: t('inputs.institution.desc'),
                placeholder: t('inputs.institution.placeholder'),
              },
              {
                id: 'research_team.student_institution_country',
                reference: 'student_institution_country',
                type: 'addr',
                span: 12,
                withAsterisk: true,
                addrType: 'country',
                label: t('inputs.country.label'),
                valueKey: 'id',
              },
              {
                id: 'research_team.academic_degree',
                reference: 'academic_degree',
                span: 12,
                type: 'select',
                label: t('inputs.academicDegree.label'),
                withAsterisk: true,
                placeholder: t('inputs.academicDegree.placeholder'),
                data: degreeOptions,
              },

              ...(spreadOnCondition(
                form.getValues().research_team.academic_degree === 'OTHER',
                [
                  {
                    span: 12,
                    id: 'research_team.academic_degree_other',
                    reference: 'academic_degree_other',
                    type: 'text',
                    label: t('inputs.studyDesignation.label'),
                    placeholder: t('inputs.studyDesignation.placeholder'),
                  },
                ],
              ) as []),
            ],
          ) as []),
        ],
      },
    ],
    [
      degreeOptions,
      form.getValues().research_team.is_student_research,
      form.getValues().research_team.academic_degree,
      form.getValues().research_team.student_institution,
      form.getValues().research_team.is_student_research,
      t,
    ],
  );

  form.watch('research_team.academic_degree', ({ value }) => {
    if (value !== 'OTHER') {
      form.setFieldValue('research_team.academic_degree_other', '');
    }
  });
  form.watch('research_team.is_student_research', ({ value }) => {
    if (value === 'true') {
      form.setFieldValue(
        'implementation_plan.research_implementation_type',
        'through_research_institutions',
      );
    }
    if (value === 'false') {
      form.setFieldValue(
        `research_team.${RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS}`,
        [],
      );
    }
  });

  return (
    <>
      <Text fz="body_m" fw={600}>
        <Translation tkey="protocols.steps.researchTeams.studentResearch.title" />
      </Text>
      <Paper bg="gray.0" px={rem(16)}>
        <FormGenerator
          reduxState={research_team}
          form={form}
          fields={fieldSets}
        />
      </Paper>
    </>
  );
}
