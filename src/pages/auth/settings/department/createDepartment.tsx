import {
  DepartmentForm,
  departmentFormSchema,
} from '@/validations/department.validation';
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
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import { t } from '@utils/translation';
import { ReactNode, useMemo } from 'react';

interface departmentProps {
  title?: string | ReactNode;
  desc?: string | ReactNode;
  subDesc?: string | ReactNode;
  editMode?: 'create' | 'edit';
}

const handleCloseModal = () => modals.close('add-department');

function DepartmentCreate({
  form,
  title,
  editMode,
  desc,
  subDesc,
}: PropsWithForm<DepartmentForm> & departmentProps) {
  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'name',
            span: 12,
            type: 'text',
            label: 'Department',
            placeholder: 'type the department name',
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
          <Text fz="body_l" fw={500}>
            {title}
          </Text>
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
            <Translation tkey="departmentConfig.createDepartment.saveBtn" />
          ) : (
            <Translation tkey="departmentConfig.editDepartment.saveBtn" />
          )}
        </Button>
        <Button variant="default" onClick={handleCloseModal}>
          <Translation tkey="departmentConfig.createDepartment.cancelBtn" />
        </Button>
      </Group>
    </Box>
  );
}

export const CreateDepartment = withForm<DepartmentForm>({
  url: '/departments',
  mode: 'uncontrolled',
  initialValues: {
    name: '',
  } as DepartmentForm,
  validationSchema: departmentFormSchema,
  submitButton: {
    custom: true,
  },
  postSubmissionOptions: {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/departments/'] });

      notifications.show({
        color: 'green',
        title: 'Success!',
        message: t('departmentConfig.createDepartment.successText'),
      });
      handleCloseModal();
    },
    onError: () => {
      notifications.show({
        color: 'red',
        title: 'Error',
        message: t('departmentConfig.createDepartment.errorText'),
      });
      handleCloseModal();
    },
  },
  containerProps: { fluid: true, py: 'md' },
})({ Component: DepartmentCreate });
