import { PROTOCOl_FIELDS } from '@/constants/protocolFields';
import { DropdownType, IDropdown } from '@/interface/dropdown.interface';
import ExpandableText from '@components/ExpandableText/expandableText';
import List from '@components/List';
import Translation from '@components/Translation';
import useFilter from '@hooks/useFilter';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Menu,
  Paper,
  rem,
  ScrollArea,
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
import { useEffect } from 'react';
import Sidebar from '../Sidebar';
import { ProtocolFieldFormWrapper } from './manageProtocolFields';
import ClearFilterButton from '@components/ClearFilterButton';
import NoData from './noData';

export default function ProtocolFields() {
  const { t } = useTranslation();
  const theme = useMantineTheme();
  // The list is filtered by dropdown type and value
  type TFieldFilters = Partial<Pick<IDropdown, 'type' | 'value'>>;
  const defaultQuery: TFieldFilters = {
    value: '',
  };
  const { setFilters, filters } = useFilter<TFieldFilters>({ defaultQuery });
  useEffect(() => {
    setFilters({
      type: filters?.type,
      value: '',
    });
  }, [filters?.type]);

  const handleClearFilters = () => {
    setFilters({ value: '' });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery,
    ['type'],
  );

  const currentField = PROTOCOl_FIELDS.find(
    (item) => item?.id === filters?.type,
  );
  const handleEdit = (id: string) => {
    modals.open({
      modalId: 'protocol-modal',
      size: 'lg',
      title: null,
      withCloseButton: false,
      children: (
        <ProtocolFieldFormWrapper
          title={currentField && currentField?.title}
          // @ts-expect-error fix later
          field={currentField}
          editMode="edit"
          mode="edit"
          type={currentField?.id}
          id={id}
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
        url: `/dropdown/`,
      },
    });
  };

  const handleStatus = (id: string, status: boolean | string) => {
    modals.openContextModal({
      modal: 'status',
      withCloseButton: false,
      centered: true,
      innerProps: {
        title: status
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
        url: `/dropdown/${id}`,
      },
    });
  };

  const colHelper = createColumnHelper<IDropdown>();

  const columns = [
    colHelper.accessor('value', {
      header: 'Name',
      enableSorting: true,
      cell: ({ row }) => {
        const text = row.original?.value || '-';

        return <ExpandableText characterLimit={80} width={240} text={text} />;
      },
    }),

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

  if (!Object.values(DropdownType).includes(filters?.type as DropdownType)) {
    throw new Response('Not Found', { status: 404 });
  }

  return (
    <Sidebar>
      <Paper bg="white" radius="md" p={rem(24)} w={'100%'}>
        <Text fz="body_m" fw={500} mb="xs">
          <Translation tkey={currentField?.title || ''} />
        </Text>
        <Text fz="caption_l" c="dimmed">
          <Translation tkey={currentField?.desc ?? ''} />
        </Text>
        <Group justify="space-between" mb="md">
          <ScrollArea h="calc(100vh - 230px)" w="100%">
            <List<IDropdown>
              noData={<NoData />}
              title=""
              columns={columns as ColumnDef<IDropdown>[]}
              listHeader={
                <Group justify="space-between" mb="md">
                  <TextInput
                    key={filters?.type}
                    w={rem(420)}
                    value={filters?.value || ''}
                    placeholder={t(currentField?.placeholder || '')}
                    leftSection={<IconSearch size={18} />}
                    variant="filled"
                    styles={{
                      input: {
                        backgroundColor: theme.colors.gray[0],
                      },
                    }}
                    onChange={(e) => setFilters({ value: e.target.value })}
                  />
                  {showClearFilters && (
                    <ClearFilterButton onClick={handleClearFilters} size="sm" />
                  )}
                  <Button
                    leftSection={<IconPlus size={20} />}
                    fz="body_s"
                    radius="sm"
                    onClick={() => {
                      modals.open({
                        modalId: 'protocol-modal',
                        size: 'lg',
                        title: null,
                        withCloseButton: false,
                        padding: 'xs',
                        children: (
                          <ProtocolFieldFormWrapper
                            title={currentField && currentField?.title}
                            // @ts-expect-error fix later
                            field={currentField}
                            editMode="create"
                            type={currentField?.id}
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
              url={`/dropdown`}
            />
          </ScrollArea>
        </Group>
      </Paper>
    </Sidebar>
  );
}
