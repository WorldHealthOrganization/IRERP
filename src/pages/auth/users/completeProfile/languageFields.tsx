import { EducationAndExpertise } from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useTranslation from '@hooks/useTranslation';
import { Grid, Group, Stack, ThemeIcon } from '@mantine/core';
import { IconX } from '@tabler/icons-react';

export default function LanguageFields({
  form,
  index,
  removeLanguageFields,
}: PropsWithForm<EducationAndExpertise> & {
  index: number;
  removeLanguageFields: (index: number) => void;
}) {
  const { t } = useTranslation();

  return (
    <Stack
      mb="md"
      gap={0}
      bg="gray.0"
      p="sm"
      style={(theme) => ({
        borderRadius: theme.radius.xl,
      })}
    >
      <Group justify="end">
        <ThemeIcon
          size="sm"
          variant="light"
          radius={'md'}
          c={'gray'}
          onClick={() => removeLanguageFields(index)}
          style={{ cursor: 'pointer' }}
        >
          <IconX size={16} strokeWidth={2} />
        </ThemeIcon>
      </Group>
      <Grid>
        <Grid.Col span={{ md: 8 }}>
          <FormElements
            type="text"
            id="language"
            placeholder={t(
              'completeProfile.steps.educationAndExpertise.languages.languagePlaceholder',
            )}
            label={<Translation tkey="Language" />}
            {...form.getInputProps(`languages.${index}.language`)}
          />
        </Grid.Col>
        <Grid.Col span={{ md: 4 }}>
          <FormElements
            type="select"
            id="proficiency"
            placeholder={t(
              'completeProfile.steps.educationAndExpertise.languages.proficiencyPlaceholder',
            )}
            label={<Translation tkey="Proficiency" />}
            data={[
              { value: 'basic', label: 'Basic' },
              { value: 'fair', label: 'Fair' },
              { value: 'fluent', label: 'Fluent' },
            ]}
            value={form.getValues()?.languages?.[index]?.proficiency}
            {...form.getInputProps(`languages.${index}.proficiency`)}
          />
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
