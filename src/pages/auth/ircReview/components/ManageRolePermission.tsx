import { IListReponse, IResponseError } from '@/interface/api.interface';
import FormElements from '@components/Form/Elements';
import Table from '@components/Table';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import cax from '@libs/cax';
import {
  ActionIcon,
  Button,
  Checkbox,
  Flex,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import { omit } from '@utils/objectUtils';
import toastError from '@utils/toastError';
import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

export interface Permission extends Record<string, unknown> {
  id?: ID;
  irc?: ID;
  role: 'chairman' | 'secretary' | 'member';
  summary: boolean;
  details: boolean;
  research_profile: boolean;
  membership: boolean;
  documents: boolean;
  physical_visit: boolean;
}

const ManageRolePermissionForm = ({
  form,
}: PropsWithForm<{ permissions: Permission[] }>) => {
  const { id } = useParams();
  const settings = usePlatformSettings();
  const { t } = useTranslation();

  const permissionData = useFetch<'get', IListReponse<Permission>>(
    `/tab-permissions`,
    'get',
    {
      enabled: !!id,
    },
    `irc=${id}&group_by=role`,
  );

  const colHelper = createColumnHelper<Permission>();

  const columns = useMemo(
    () => [
      colHelper.display({
        id: 'roles',
        header: '',
        cell: ({ row }) => (
          <Text fz="caption_l" fw={400} c="dimmed">
            {getRoleDisplayLabel(row.original.role)}
          </Text>
        ),
      }),
      colHelper.display({
        id: 'summary',
        header: 'Summary',
        cell: ({ row }) => (
          <Group justify="center">
            <FormElements
              type="checkbox"
              size="xs"
              color="blue.7"
              {...form.getInputProps(`permissions.${row.index}.summary`, {
                type: 'checkbox',
              })}
            />
          </Group>
        ),
      }),
      colHelper.display({
        id: 'details',
        header: settings.settings?.erc_name
          ? t('manageRole.columnHeader', {
              IRC: settings.settings?.erc_name,
            })
          : t('manageRole.columnHeader', { IRC: 'IRC' }),
        cell: ({ row }) => (
          <Group justify="center">
            <FormElements
              type="checkbox"
              size="xs"
              color="blue.7"
              {...form.getInputProps(`permissions.${row.index}.details`, {
                type: 'checkbox',
              })}
            />
          </Group>
        ),
      }),
      colHelper.display({
        id: 'research_profile',
        header: 'Research Profile',
        cell: ({ row }) => (
          <Group justify="center">
            <FormElements
              type="checkbox"
              size="xs"
              color="blue.7"
              {...form.getInputProps(
                `permissions.${row.index}.research_profile`,
                {
                  type: 'checkbox',
                },
              )}
            />
          </Group>
        ),
      }),
      colHelper.display({
        id: 'membership',
        header: 'Membership',
        cell: ({ row }) => (
          <Group justify="center">
            <Checkbox
              size="xs"
              color="blue.7"
              {...form.getInputProps(`permissions.${row.index}.membership`, {
                type: 'checkbox',
              })}
            />
          </Group>
        ),
      }),
      colHelper.display({
        id: 'documents',
        header: 'Supporting Documents',
        cell: ({ row }) => (
          <Group justify="center">
            <Checkbox
              size="xs"
              color="blue.7"
              {...form.getInputProps(`permissions.${row.index}.documents`, {
                type: 'checkbox',
              })}
            />
          </Group>
        ),
      }),
      colHelper.display({
        id: 'physical_visit',
        header: 'Physical Visits',
        cell: ({ row }) => (
          <Group justify="center">
            <Checkbox
              size="xs"
              color="blue.7"
              {...form.getInputProps(
                `permissions.${row.index}.physical_visit`,
                {
                  type: 'checkbox',
                },
              )}
            />
          </Group>
        ),
      }),
    ],
    [form.getValues(), t],
  );

  useEffect(() => {
    if (permissionData?.isFetched) {
      const initialData = permissionData?.data?.data?.results;
      if (initialData?.length) {
        form.setValues({ permissions: initialData });
      }
    }
    return () => form.reset();
  }, [permissionData?.data?.data?.results]);

  return (
    <Stack gap="lg">
      <Flex align="flex-start" justify="space-between">
        <Stack gap={0}>
          <Text fz="body_m" fw={500} c="gray.12">
            <Translation
              tkey="manageRole.title"
              options={{
                IRC: settings.settings?.erc_name
                  ? settings.settings?.erc_name
                  : 'IRC',
              }}
            />
          </Text>
          <Text fz="caption_l" fw={400} c="dimmed">
            <Translation
              tkey="manageRole.description"
              options={{
                IRC: settings.settings?.erc_name
                  ? settings.settings?.erc_name
                  : 'IRC',
              }}
            />
          </Text>
        </Stack>
        <ActionIcon
          radius="xxl"
          variant="light"
          c="dimmed"
          size={24}
          onClick={() => modals.close('manage-role-permission')}
        >
          <IconX size={14} stroke={2} />
        </ActionIcon>
      </Flex>
      <Table
        loading={permissionData.isLoading}
        data={form.getValues()?.permissions || []}
        columns={columns}
        verticalSpacing="md"
      />
      <Group gap="xs">
        <Button
          variant="light"
          onClick={() => modals.close('manage-role-permission')}
        >
          Discard
        </Button>
        <Button type="submit">Save Changes</Button>
      </Group>
    </Stack>
  );
};

const ManageRolePermission = withForm<{ permissions: Permission[] }>({
  url: '',
  mode: 'controlled',
  initialValues: {
    permissions: [
      {
        role: 'chairman',
        summary: false,
        details: false,
        research_profile: false,
        membership: false,
        documents: false,
        physical_visit: false,
      },
      {
        role: 'secretary',
        summary: false,
        details: false,
        research_profile: false,
        membership: false,
        documents: false,
        physical_visit: false,
      },
      {
        role: 'member',
        summary: false,
        details: false,
        research_profile: false,
        membership: false,
        documents: false,
        physical_visit: false,
      },
    ],
  },
  submitButton: {
    custom: true,
  },
  async customSubmitHandler(data) {
    try {
      data?.permissions?.forEach((permission) => {
        if (permission?.id) {
          cax().patch(
            `/tab-permissions/${permission.id}/`,
            omit(permission, ['id']),
          );
        } else {
          cax().post(`/tab-permissions/`, permission);
        }
        modals.close('manage-role-permission');
      });
    } catch (error) {
      // @ts-expect-error ignore
      if (error?.response && error?.response?.error)
        // @ts-expect-error ignore
        toastError(error?.response?.error as IResponseError);
    }
  },
})({ Component: ManageRolePermissionForm });

const rolePermissionModal = {
  size: 'xl',
  modalId: 'manage-role-permission',
  withCloseButton: false,
  children: <ManageRolePermission />,
};

export default rolePermissionModal;
