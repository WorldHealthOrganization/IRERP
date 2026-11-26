import { IListReponse } from '@/interface/api.interface';
import { Training } from '@/validations/traning.validation';
import { EducationAndExpertise } from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import valueExtractor from '@utils/valueExtractor';
import { useMemo } from 'react';

export default function TraniningsAndCertificatesFields({
  form,
  index,
  removeTrainingFields,
}: PropsWithForm<EducationAndExpertise> & {
  index: number;
  removeTrainingFields: (index: number) => void;
}) {
  const { t } = useTranslation();
  const trainings = useFetch<'get', IListReponse<Training>>(
    '/training-certificates/',
    'get',
  );
  const trainingOptions = useMemo(() => {
    const options = trainings.data?.data?.results?.map(
      (training: Training) => ({
        value: String(training.id),
        label: training.label,
      }),
    );

    if (Array.isArray(options)) {
      const others = options.filter((item) => item.label === 'Others');
      const filteredOptions = options.filter((item) => item.label !== 'Others');
      return [...filteredOptions, ...others];
    }

    return [];
  }, [trainings.data?.data?.results]);

  // const selectedTraining = form
  //   .getValues()
  //   .trainings.map((t) => t.training_certificate || []);
  // const currentValue =
  //   form.getValues()?.trainings?.[index]?.training_certificate;

  const selectedTraining = useMemo(() => {
    return form.getValues().trainings.map((t) => t.training_certificate || []);
  }, [form.getValues().trainings]);

  const currentValue = useMemo(() => {
    return form.getValues()?.trainings?.[index]?.training_certificate;
  }, [form.getValues()?.trainings?.[index]]);

  return (
    <Stack
      mb="md"
      bg="gray.0"
      p="sm"
      style={(theme) => ({
        borderRadius: theme.radius.xl,
      })}
    >
      <Group justify="space-between">
        <Text fz="caption_l" fw={500}>
          <Translation tkey="completeProfile.steps.educationAndExpertise.trainingsAndCertificates.type_of_training_certificate" />
        </Text>

        <ThemeIcon
          size="sm"
          variant="light"
          radius={'md'}
          c={'gray'}
          onClick={() => removeTrainingFields(index)}
          style={{ cursor: 'pointer' }}
        >
          <IconX size={16} strokeWidth={2} />
        </ThemeIcon>
      </Group>
      <FormElements
        id={`trainings.${index}.training_certificate`}
        type="select"
        placeholder={t(
          'completeProfile.steps.educationAndExpertise.trainingsAndCertificates.trainingCertificatePlaceholder',
        )}
        searchable={false}
        data={trainingOptions.map((option) => ({
          ...option,
          disabled:
            selectedTraining.includes(option.value) &&
            option.value !== currentValue,
        }))}
        value={valueExtractor(
          form.getValues(),
          `trainings.${index}.training_certificate`,
        )}
        {...form.getInputProps(`trainings.${index}.training_certificate`)}
      />
      <FormElements
        id={`trainings.${index}.files`}
        type="file-button"
        w="50%"
        rightSection={
          form.values.trainings[index]?.files ? (
            <IconX
              style={{ cursor: 'pointer' }}
              onClick={(e) => {
                e.stopPropagation();
                form.setFieldValue(`trainings.${index}.files`, null);
              }}
              size={'16px'}
            />
          ) : null
        }
        accept={[
          ...___ACCEPTED_FILE_EXTENSIONS__,
          ...___ACCEPTED_IMAGE_EXTENSIONS__,
        ].join(',')}
        placeholder={t(
          'completeProfile.steps.educationAndExpertise.trainingFilePlaceholder',
        )}
        {...form.getInputProps(`trainings.${index}.files`)}
      />
    </Stack>
  );
}
