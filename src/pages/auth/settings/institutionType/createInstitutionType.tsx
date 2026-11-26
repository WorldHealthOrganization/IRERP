import {
  institutionTypeSchema,
  TInstitutionType,
} from '@/validations/institutionType.validation';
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

interface instituteTypeProps {
  title?: string | ReactNode;
  desc?: string | ReactNode;
  subDesc?: string | ReactNode;
  editMode?: 'create' | 'edit';
}

const handleCloseModal = () => modals.close('add-institution');

function InstitutionTypeCreate({
  form,
  title,
  editMode,
  subDesc,
  desc,
}: PropsWithForm<TInstitutionType> & instituteTypeProps) {
  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'name',
            span: 12,
            type: 'text',
            label: 'Institution type',
            placeholder: 'type the institute type name',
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
            <Translation tkey="institutionTypeConfig.createInstitution.saveBtn" />
          ) : (
            <Translation tkey="institutionTypeConfig.editInstitution.saveBtn" />
          )}
        </Button>
        <Button variant="default" onClick={handleCloseModal}>
          <Translation tkey="institutionTypeConfig.createInstitution.cancelBtn" />
        </Button>
      </Group>
    </Box>
  );
}

export const CreateInsitutionType = withForm<TInstitutionType>({
  url: '/institutions/types',
  mode: 'controlled',
  initialValues: {
    name: '',
  } as TInstitutionType,
  validationSchema: institutionTypeSchema,
  submitButton: {
    custom: true,
  },
  postSubmissionOptions: {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/institutions/types/'] });

      notifications.show({
        color: 'green',
        title: 'Success!',
        message: t('institutionConfig.createInstitution.successText'),
      });
      handleCloseModal();
    },
    onError: () => {
      notifications.show({
        color: 'red',
        title: 'Error',
        message: t('institutionConfig.createInstitution.errorText'),
      });
      handleCloseModal();
    },
  },
  containerProps: { fluid: true, py: 'md' },
})({ Component: InstitutionTypeCreate });
