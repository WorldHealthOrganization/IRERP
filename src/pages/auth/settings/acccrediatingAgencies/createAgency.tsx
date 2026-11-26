import {
  AccerdiationForm,
  accrediationFormSchema,
} from '@/validations/accrediation.validation';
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
import toastError from '@utils/toastError';
import { t } from '@utils/translation';
import { ReactNode, useMemo } from 'react';

interface accrediationProps {
  title?: string | ReactNode;
  desc?: string | ReactNode;
  subDesc?: string | ReactNode;
  editMode?: 'create' | 'edit';
}

const handleCloseModal = () => modals.close('add-agency');

function AgencyCreate({
  form,
  title,
  editMode,
  desc,
  subDesc,
}: PropsWithForm<AccerdiationForm> & accrediationProps) {
  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'name',
            span: 12,
            type: 'text',
            label: 'Accreditation name',
            placeholder: 'type the accreditation name',
          },
          {
            id: 'acronym',
            span: 12,
            type: 'text',
            label: 'Acronym',
            placeholder: 'type the acronym ',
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
            <Translation tkey="accrediationConfig.createAccrediatingAgency.saveBtn" />
          ) : (
            <Translation tkey="accrediationConfig.editAccrediatingAgency.saveBtn" />
          )}
        </Button>
        <Button variant="default" onClick={handleCloseModal}>
          <Translation tkey="accrediationConfig.createAccrediatingAgency.cancelBtn" />
        </Button>
      </Group>
    </Box>
  );
}

export const CreateAgency = withForm<AccerdiationForm>({
  url: '/accrediting-agencies',
  mode: 'controlled',
  initialValues: {
    name: '',
  } as AccerdiationForm,
  validationSchema: accrediationFormSchema,
  submitButton: {
    custom: true,
  },
  postSubmissionOptions: {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/accrediting-agencies/'] });

      notifications.show({
        color: 'green',
        title: 'Success!',
        message: t('accrediationConfig.createAccrediatingAgency.successText'),
      });
      handleCloseModal();
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
      // handleCloseModal();
    },
  },
  containerProps: { fluid: true, py: 'md' },
})({ Component: AgencyCreate });
