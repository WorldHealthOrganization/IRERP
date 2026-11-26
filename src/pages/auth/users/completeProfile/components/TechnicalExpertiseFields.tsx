import { IListReponse } from '@/interface/api.interface';
import { TechExpertise } from '@/validations/expertise.validations';
import { EducationAndExpertise } from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { MantineTheme, Stack, useMantineTheme } from '@mantine/core';
import { useMemo } from 'react';

export default function TechnicalExpertiseFields({
  form,
}: PropsWithForm<EducationAndExpertise>) {
  const { t } = useTranslation();
  const theme = useMantineTheme();
  const technicalExpertiseQuery = useFetch<'get', IListReponse<TechExpertise>>(
    '/technical-expertises/?limit=all',
    'get',
  );

  const technicalExpertiseOptions = useMemo(() => {
    const options =
      technicalExpertiseQuery.data?.data.results?.map((tech) => ({
        label: tech.name,
        value: String(tech.id),
      })) || [];

    const otherOptions = options.filter(
      (option) => option.label.toUpperCase() === 'OTHER',
    );
    const regularOptions = options.filter(
      (option) => option.label.toUpperCase() !== 'OTHER',
    );

    return [...regularOptions, ...otherOptions];
  }, [technicalExpertiseQuery.data?.data.results]);

  const otherOption = technicalExpertiseOptions.find(
    (option) => option.label.toUpperCase() === 'OTHER',
  );

  return (
    <Stack>
      <FormElements<'multi-select'>
        id="technical_expertise"
        type="multi-select"
        label={
          <Translation tkey="completeProfile.steps.educationAndExpertise.technicalExpertise" />
        }
        labelProps={{
          style: {
            fontSize: theme.fontSizes.body_m,
            fontWeight: 500,
          },
        }}
        error={form.errors.technical_expertise}
        placeholder={t(
          'completeProfile.steps.educationAndExpertise.technicalExpertisePlaceholder',
        )}
        data={technicalExpertiseOptions}
        classNames={{
          pillsList: 'custom-pillsList-override',
        }}
        styles={(theme: MantineTheme) => {
          return {
            pill: {
              backgroundColor: theme.colors.blue[1],
              color: theme.colors.blue[10],
            },

            inputField: {
              display: 'block',
            },
            pillsList: {
              flexDirection: 'row',
            },
          };
        }}
        required
        {...form.getInputProps('technical_expertise')}
      />
      {!!otherOption &&
        !!otherOption?.value &&
        form.getValues().technical_expertise?.includes(otherOption?.value) && (
          <FormElements
            id="technical_expertise_other"
            type="textarea"
            label="Please specify the technical expertise"
            placeholder="Type here..."
            {...form.getInputProps('technical_expertise_other')}
          />
        )}
    </Stack>
  );
}
