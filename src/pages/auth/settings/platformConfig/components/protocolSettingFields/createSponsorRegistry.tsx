import { IListReponse } from '@/interface/api.interface';
import {
  Sponsor,
  sponsorRegistrySchema,
} from '@/validations/sponsorRegistry.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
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
import AddressFields from '@pages/auth/users/completeProfile/AddressFields';
import { IconX } from '@tabler/icons-react';
import { t } from '@utils/translation';
import { ReactNode, useEffect, useMemo } from 'react';

interface sponsorRegistryProps {
  title?: string | ReactNode;
  desc?: string | ReactNode;
  subDesc?: string | ReactNode;
  editId?: string;
  editMode?: 'create' | 'edit';
}

const handleCloseModal = () => modals.close('sponsor-registry');

function SponsorRegistryCreate({
  form,
  title,
  subDesc,
  editMode,
  desc,
  editId,
}: PropsWithForm<Sponsor> & sponsorRegistryProps) {
  const { t } = useTranslation();
  // The result is not read here. The request is kept as it was (it warms the
  // sponsor-registry query); it may be removable if nothing relies on that.
  useFetch<'get', IListReponse<Sponsor>>('/protocols/sponsor-registry', 'get');

  useEffect(() => {
    if (editId != null && editId !== '') {
      form.setFieldValue('id', editId);
    }
  }, [editId]);

  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'name',
            span: 12,
            type: 'text',
            label: t('sponsorConfig.inputs.name.label'),
            placeholder: t('sponsorConfig.inputs.name.placeholder'),
          },
        ],
      },
    ],
    [t],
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
      <AddressFields
        type="permanent"
        form={form}
        noStreetAddress={false}
        withRoomNo={false}
        ids={['country', 'state', 'district', 'address']}
      />

      <Divider mt={rem(8)} mb={rem(16)} />
      <Group justify="flex-end">
        <Button type="submit" data-testid="submit-button">
          {editMode === 'create' ? (
            <Translation tkey="sponsorConfig.createSponsor.saveBtn" />
          ) : (
            <Translation tkey="sponsorConfig.editSponsor.saveBtn" />
          )}
        </Button>
        <Button variant="default" onClick={handleCloseModal}>
          <Translation tkey="sponsorConfig.createSponsor.cancelBtn" />
        </Button>
      </Group>
    </Box>
  );
}

export const CreateSponsorRegistry = withForm<Sponsor>({
  url: '/protocols/sponsor-registry',
  mode: 'controlled',
  initialValues: {
    name: '',
    country: '',
    address: '',
    state: '',
    district: '',
  } as Sponsor,

  validationSchema: sponsorRegistrySchema,
  submitButton: {
    custom: true,
  },

  postSubmissionOptions: {
    onSuccess: () => {
      queryClient.refetchQueries({
        queryKey: ['/protocols/sponsor-registry/'],
      });

      notifications.show({
        color: 'green',
        title: t('notificationTexts.success'),
        message: t('sponsorConfig.createSponsor.successText'),
      });
      handleCloseModal();
    },
    onError: () => {
      notifications.show({
        color: 'red',
        title: t('notificationTexts.error'),
        message: t('sponsorConfig.createSponsor.errorText'),
      });
      handleCloseModal();
    },
  },
  containerProps: { fluid: true, py: 'md' },
})({ Component: SponsorRegistryCreate });
