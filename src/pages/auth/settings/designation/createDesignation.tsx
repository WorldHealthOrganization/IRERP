import {
  DesignationForm,
  designationFormSchema,
} from '@/validations/designation.validation';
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

interface designationProps {
  title?: string | ReactNode;
  desc?: string | ReactNode;
  editMode?: 'create' | 'edit';
  subDesc?: string | ReactNode;
}

const handleCloseModal = () => modals.close('add-designations');

function DesignationCreate({
  form,
  title,
  editMode,
  subDesc,
  desc,
}: PropsWithForm<DesignationForm> & designationProps) {
  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'name',
            span: 12,
            type: 'text',
            label: 'Designation',
            placeholder: 'type the designation name',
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
          onClick={handleCloseModal}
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
            <Translation tkey="designationConfig.createDesignation.saveBtn" />
          ) : (
            <Translation tkey="designationConfig.editDesignation.saveBtn" />
          )}
        </Button>
        <Button variant="default" onClick={handleCloseModal}>
          <Translation tkey="designationConfig.createDesignation.cancelBtn" />
        </Button>
      </Group>
    </Box>
  );
}

export const CreateDesignation = withForm<DesignationForm>({
  url: '/designations',
  mode: 'uncontrolled',
  initialValues: {
    name: '',
  } as DesignationForm,
  validationSchema: designationFormSchema,
  submitButton: {
    custom: true,
  },
  postSubmissionOptions: {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/designations/'] });

      notifications.show({
        color: 'green',
        title: 'Success!',
        message: t('designationConfig.createDesignation.successText'),
      });
      handleCloseModal();
    },
    onError: () => {
      notifications.show({
        color: 'red',
        title: 'Error',
        message: t('designationConfig.createDesignation.errorText'),
      });
      handleCloseModal();
    },
  },
  containerProps: { fluid: true, py: 'md' },
})({ Component: DesignationCreate });
