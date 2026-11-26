import {
  TrainingForm,
  traningFormSchema,
} from '@/validations/traning.validation';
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

import { ReactNode, useMemo } from 'react';

interface traningCertificateProps {
  title?: string | ReactNode;
  desc?: string | ReactNode;
  editMode?: 'create' | 'edit';
}

const handleCloseModal = () => modals.close('add-certificate');

function TrainingCreate({
  form,
  title,
  editMode,
  desc,
}: PropsWithForm<TrainingForm> & traningCertificateProps) {
  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'label',
            span: 12,
            type: 'text',
            label: 'Label',
            placeholder: 'Enter Your Training Certificate',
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
        {/* {subDesc} */}
      </Text>

      <Divider my={rem(16)} />
      <FormGenerator fields={fields} form={form} />
      <Divider mt={rem(8)} mb={rem(16)} />
      <Group justify="flex-end">
        <Button type="submit">
          {editMode === 'create' ? (
            <Translation tkey="trainingConfig.createTraining.saveBtn" />
          ) : (
            <Translation tkey="trainingConfig.editTraining.saveBtn" />
          )}
        </Button>
        <Button variant="default" onClick={handleCloseModal}>
          <Translation tkey="trainingConfig.editTraining.cancelBtn" />
        </Button>
      </Group>
    </Box>
  );
}

export const CreateTrainingCertificate = withForm<TrainingForm>({
  url: '/training-certificates',

  mode: 'controlled',
  initialValues: {
    label: '',
    type: 'training_academic',
  } as TrainingForm,
  validationSchema: traningFormSchema,
  submitButton: {
    custom: true,
  },
  postSubmissionOptions: {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/training-certificates/'] });

      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'Training Certificate created successfully',
      });

      handleCloseModal();
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  },
  containerProps: { fluid: true, py: 'md' },
})({ Component: TrainingCreate });
