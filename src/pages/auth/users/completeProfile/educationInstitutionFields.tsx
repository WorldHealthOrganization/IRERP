import { IListReponse } from '@/interface/api.interface';
import { TDegree } from '@/validations/degree.validation';
import { EducationAndExpertise } from '@/validations/user.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import { Grid, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { useMemo } from 'react';

function EducationInstitutionFields({
  form,
  index,
  isRemovable,
  removeInstituteFields,
}: PropsWithForm<EducationAndExpertise> & {
  index: number;
  isRemovable: boolean;
  removeInstituteFields: (index: number) => void;
}) {
  const degreeDate = useFetch<'get', IListReponse<TDegree>>(
    '/degrees',
    'get',
    {},
    'is_active=true',
  );
  const degreeOptions = useMemo(
    () =>
      degreeDate.data?.data.results?.map((degree) => ({
        label: degree.name,
        value: String(degree.id),
      })) || [],
    [degreeDate.data?.data.results],
  );

  const fieldSets: TFieldSet[] = [
    {
      legend: '',
      fields: [
        {
          span: 12,
          id: `educational_institutions.${index}.institution`,
          type: 'text',
          label: 'Institute',
          placeholder: 'Enter Institute Name',
          required: true,
        },

        <Grid.Col span={12} key={`educational_institutions.${index}.country`}>
          <FormElements<'addr'>
            data-testid={`country-select-${index}`}
            type="addr"
            addrType="country"
            label="Country"
            required={true}
            id={`educational_institutions.${index}.country`}
            placeholder="Select Country"
            // value={valueExtractor(
            //   form.getValues(),
            //   `educational_institutions.${index}.country`,
            // )}
            withAsterisk
            {...form.getInputProps(`educational_institutions.${index}.country`)}
          />
        </Grid.Col>,
        {
          span: 12,
          id: `educational_institutions.${index}.highest_degree`,
          type: 'select',
          label: 'Highest Educational Qualification Completed',
          placeholder: 'Select Degree',
          required: true,
          // value: valueExtractor(
          //   form.getValues(),
          //   `educational_institutions.${index}.highest_degree`,
          // ) as string,
          data: degreeOptions,
        },
        {
          span: 12,
          type: 'file',
          id: `educational_institutions.${index}.files`,
          placeholder: 'Upload proof of completion',
          buttonContent: 'Upload',
          label: (
            <Translation
              tkey="completeProfile.steps.educationAndExpertise.uploadLabel"
              // @ts-expect-error fix later
              components={{
                Text: <Text c="dimmed" size="caption_l" component="span" />,
              }}
            />
          ),
          DropzoneProps: {
            accept: {
              'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
              'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
              'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
            },
          },
        },

        {
          span: 12,
          id: `educational_institutions.${index}.program_name`,
          type: 'text',
          label: (
            <Translation
              tkey="completeProfile.steps.educationAndExpertise.programName"
              // @ts-expect-error fix later
              components={{
                Text: <Text c="dimmed" size="caption_l" component="span" />,
              }}
            />
          ),
          placeholder: 'Enter field of study',
        },
      ],
    },
  ];
  return (
    <Stack
      bg="gray.0"
      p="sm"
      style={(theme) => ({
        borderRadius: theme.radius.xl,
      })}
    >
      <Group justify="space-between">
        <Text fz="body_m" fw={500}>
          <Translation tkey="completeProfile.steps.educationAndExpertise.sectionTitle.highest_educational_qualification_completed" />
        </Text>
        {isRemovable && (
          <ThemeIcon
            data-testid={`remove-icon-${index}`}
            size="sm"
            variant="light"
            radius={'md'}
            c={'gray'}
            onClick={() => removeInstituteFields(index)}
            style={{ cursor: 'pointer' }}
          >
            <IconX size={16} strokeWidth={2} />
          </ThemeIcon>
        )}
      </Group>

      <FormGenerator fields={fieldSets} form={form} />
    </Stack>
  );
}

export default EducationInstitutionFields;
