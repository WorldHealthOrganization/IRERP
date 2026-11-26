import {
  TechExpertiseForm,
  TechnicalExpertiseFormSchema,
} from '@/validations/expertise.validations';
import FormGenerator, { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Box,
  Button,
  Divider,
  Group,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import { t } from '@utils/translation';
import { ReactNode, useMemo } from 'react';

interface expertiseProps {
  title?: string | ReactNode;
  desc?: string | ReactNode;
  subDesc?: string | ReactNode;
  editMode?: 'create' | 'edit';
}

function ExpertiseCreate({
  form,
  title,
  editMode,
  subDesc,
  desc,
}: PropsWithForm<TechExpertiseForm> & expertiseProps) {
  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'name',
            span: 12,
            type: 'text',
            label: 'Technical Expertise',
            placeholder: 'type the expertise name',
            required: true,
          },
        ],
      },
    ],
    [],
  );

  const theme = useMantineTheme();

  return (
    <Box>
      <Group justify="space-between" align="flex-start">
        <Stack gap={rem(0)}>
          <Title order={5}>{title}</Title>
        </Stack>
        <ActionIcon
          variant="outline"
          classNames={{ root: 'border-[var(--mantine-color-gray-4)]' }}
          c="gray.6"
          onClick={() => modals.close('technical-expertise')}
          bg="gray.0"
          radius={theme.radius.md}
          style={{
            border: 'none',
          }}
        >
          <IconX size={16} stroke={2} />
        </ActionIcon>
      </Group>
      <Text c="dimmed" fz="body_s">
        {desc}
      </Text>
      <Text c="dimmed" fz="body_s">
        {subDesc}
      </Text>
      <Divider my={rem(16)} />
      <FormGenerator fields={fields} form={form} />
      <Divider mt={rem(8)} mb={rem(16)} />
      <Group justify="flex-end">
        <Button type="submit">
          {editMode === 'create' ? (
            <Translation tkey="expertiseConfig.createExpertise.saveBtn" />
          ) : (
            <Translation tkey="expertiseConfig.editExpertise.saveBtn" />
          )}
        </Button>
        <Button
          variant="default"
          onClick={() => modals.close('technical-expertise')}
        >
          <Translation tkey="expertiseConfig.createExpertise.cancelBtn" />
        </Button>
      </Group>
    </Box>
  );
}

export const CreateExpertise = withForm<TechExpertiseForm>({
  url: '/technical-expertises',
  mode: 'uncontrolled',
  initialValues: {
    name: '',
  } as TechExpertiseForm,
  validationSchema: TechnicalExpertiseFormSchema,
  submitButton: {
    custom: true,
  },
  postSubmissionOptions: {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/technical-expertises/'] });

      notifications.show({
        color: 'green',
        title: 'Success!',
        message: t('expertiseConfig.createExpertise.successText'),
      });
      modals.close('technical-expertise');
    },
    onError: () => {
      notifications.show({
        color: 'red',
        title: 'Error',
        message: t('expertiseConfig.createExpertise.errorText'),
      });
      modals.close('technical-expertise');
    },
  },
  containerProps: { fluid: true, py: 'md' },
})({ Component: ExpertiseCreate });
