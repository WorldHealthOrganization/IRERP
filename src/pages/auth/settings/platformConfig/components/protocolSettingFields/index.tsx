import { PROTOCOl_SETTINGS_FIELD } from '@/constants/protocolSettingsField';
import {
  IProtocolSettingConfiguration,
  ProtocolSettingConfigurationType,
} from '@/interface/protcolSettingsConfiguration.interface';
import List from '@components/List';
import ClearFilterButton from '@components/ClearFilterButton';
import Translation from '@components/Translation';
import useFilter from '@hooks/useFilter';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Menu,
  rem,
  Stack,
  Text,
  TextInput,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconAlertHexagonOff,
  IconDots,
  IconEdit,
  IconPlus,
  IconSearch,
  IconTrash,
} from '@tabler/icons-react';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { hasActiveFilters } from '@utils/activeFilters';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useParams } from 'react-router-dom';
import NoData from '../protocolFields/noData';
import Sidebar from '../Sidebar';
import ProtocolSettingFieldFormWrapper from './manageProtocolSettingsField';

export default function ProtocolSettingFields() {
  const { t } = useTranslation();

  const theme = useMantineTheme();
  const { setting } = useParams();
  // The list is only filtered by label
  const defaultQuery: { label: string } = {
    label: '',
  };
  const { filters, setFilters } = useFilter<{ label: string }>({
    defaultQuery,
  });

  const handleClearFilters = () => {
    setFilters({ label: '' });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery,
  );

  const currentField = PROTOCOl_SETTINGS_FIELD.find(
    (item) => item?.id === setting,
  );

  const handleEdit = (id: string) => {
    if (!currentField) return;
    modals.open({
      modalId: 'protocol-setting-modal',
      size: 'lg',
      title: null,
      withCloseButton: false,
      children: (
        <ProtocolSettingFieldFormWrapper
          title={currentField?.title}
          field={currentField}
          editMode="edit"
          mode="edit"
          id={id}
          url={currentField?.url ?? ''}
        />
      ),
      centered: true,
    });
  };

  const handleDelete = (id: string) => {
    modals.openContextModal({
      modal: 'delete',
      withCloseButton: false,
      centered: true,
      innerProps: {
        title: currentField?.deleteTitle,
        desc: t('protocolFields.deleteDesc'),
        type: currentField?.id,
        id: id,
        successMessage: currentField?.successText,
        errorMessage: currentField?.errorText,
        url: currentField?.url,
      },
    });
  };

  const handleStatus = (id: string, status: boolean | string) => {
    modals.openContextModal({
      modal: 'status',
      withCloseButton: false,
      centered: true,
      innerProps: {
        title:
          status === true
            ? `Deactivate ${t(currentField?.title ?? '')}`
            : `Activate ${t(currentField?.title ?? '')}`,
        desc: t('protocolFields.deactivateDesc'),

        subDesc: t('protocolFields.subDesc'),
        id: id,
        successMessage: `${t(currentField?.title ?? '')} Status is successfully updated!`,
        errorMessage: `Error Updating the ${t(currentField?.title ?? '')?.toLowerCase()} status!`,
        status: status,
        type: currentField?.id,
        activateButton: currentField?.title,
        deActivateButton: currentField?.title,
        url: `/protocols/document-configs/${id}`,
      },
    });
  };

  const colHelper = createColumnHelper<IProtocolSettingConfiguration>();

  const columns = [
    colHelper.accessor('label', {
      header: 'Document Name',
      enableSorting: true,
    }),
    ...(spreadOnCondition(!!currentField?.showRequired, [
      colHelper.accessor('required', {
        header: 'Required',
        cell: ({ row }) => {
          const required = row.original.required;
          return <Text fz="caption_l">{required ? 'Yes' : 'No'}</Text>;
        },
      }),
    ]) as []),

    colHelper.accessor('display_order', {
      header: 'Display Order',
    }),

    ...(spreadOnCondition(!!currentField?.showRequired, [
      colHelper.accessor('allow_multiple', {
        header: 'Multiple File Uploads',
        cell: ({ row }) => {
          const allow_multiple = row.original.allow_multiple;
          return <Text fz="caption_l">{allow_multiple ? 'Yes' : 'No'}</Text>;
        },
      }),
    ]) as []),

    colHelper.accessor('is_active', {
      header: 'Status',
      cell: (info) => {
        const value = info.getValue();
        const bgColor =
          value === true ? theme.colors.green[1] : theme.colors.orange[1];
        const color =
          value === true ? theme.colors.green[10] : theme.colors.orange[10];
        return (
          <Badge bg={bgColor} variant="filled" c={color} size="sm">
            {info.getValue() === true ? 'active' : 'inactive'}
          </Badge>
        );
      },
    }),
    colHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const { is_active, protected: is_protected } = row.original;
        return (
          <Menu width={180} shadow="md" withArrow>
            <Menu.Target>
              <ActionIcon variant="default" size="lg" radius="md">
                <IconDots size={14} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              {!is_protected && (
                <Menu.Item
                  leftSection={<IconEdit size={20} />}
                  onClick={() => handleEdit(row.original.id as string)}
                >
                  <Translation tkey="protocolFields.editBtn" />
                </Menu.Item>
              )}
              <Menu.Item
                leftSection={<IconAlertHexagonOff size={20} />}
                onClick={() =>
                  handleStatus(String(row.original?.id), is_active ?? false)
                }
              >
                {is_active === true ? (
                  <Translation tkey="protocolFields.deactivateBtn" />
                ) : (
                  <Translation tkey="protocolFields.activateBtn" />
                )}
              </Menu.Item>
              {!is_protected && (
                <Menu.Item
                  leftSection={<IconTrash size={20} />}
                  onClick={() => handleDelete(String(row.original.id))}
                >
                  <Translation tkey="protocolFields.deleteBtn" />
                </Menu.Item>
              )}
            </Menu.Dropdown>
          </Menu>
        );
      },
    }),
  ];

  if (
    !Object.values(ProtocolSettingConfigurationType).includes(
      setting as ProtocolSettingConfigurationType,
    )
  ) {
    throw new Response('Not Found', { status: 404 });
  }

  return (
    <Sidebar>
      <Stack style={{ flex: 1, minHeight: 0 }} p="md">
        <Text fz="body_m" fw={500} mb="xs">
          <Translation tkey={currentField?.pageTitle || ''} />
        </Text>
        <Text fz="caption_l" c="dimmed">
          <Translation tkey={currentField?.pageDesc || ''} />
        </Text>
        <Box w="100%" style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
          <List<IProtocolSettingConfiguration>
            noData={<NoData />}
            columns={columns as ColumnDef<IProtocolSettingConfiguration>[]}
            listHeader={
              <Group justify="space-between" mb="md">
                <TextInput
                  w={rem(420)}
                  value={filters?.label || ''}
                  placeholder={t(currentField?.placeholder || '')}
                  leftSection={<IconSearch size={18} />}
                  variant="filled"
                  styles={{
                    input: {
                      backgroundColor: theme.colors.gray[0],
                    },
                  }}
                  onChange={(e) => setFilters({ label: e.target.value })}
                />
                {showClearFilters && (
                  <ClearFilterButton onClick={handleClearFilters} size="sm" />
                )}
                <Button
                  leftSection={<IconPlus size={20} />}
                  fz="body_s"
                  radius="sm"
                  onClick={() => {
                    if (!currentField) return;
                    modals.open({
                      modalId: 'protocol-setting-modal',
                      size: 'lg',
                      title: null,
                      withCloseButton: false,
                      padding: 'xs',
                      children: (
                        <ProtocolSettingFieldFormWrapper
                          title={currentField && currentField?.title}
                          field={currentField}
                          editMode="create"
                          url={currentField?.url ?? ''}
                        />
                      ),
                      centered: true,
                    });
                  }}
                >
                  <Translation tkey={currentField?.addBtn || ''} />
                </Button>
              </Group>
            }
            url={currentField?.url ?? ''}
          />
        </Box>
      </Stack>
    </Sidebar>
  );
}
