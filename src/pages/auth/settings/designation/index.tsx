import { AUTH_SETTINGS_FIELDS } from '@/route-names';
import { TDesignation } from '@/validations/designation.validation';
import List from '@components/List';
import { SearchInput } from '@components/SearchInput';
import ClearFilterButton from '@components/ClearFilterButton';
import NoData from '@components/Table/NoData';
import useFilter from '@hooks/useFilter';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Badge,
  Breadcrumbs,
  Button,
  Group,
  Menu,
  Paper,
  rem,
  ScrollAreaAutosize,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconAlertHexagonOff,
  IconChevronsRight,
  IconDots,
  IconEdit,
  IconPlus,
  IconSettings,
  IconTrash,
} from '@tabler/icons-react';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { hasActiveFilters } from '@utils/activeFilters';
import { Link } from 'react-router-dom';
import Sidebar from '../platformConfig/components/Sidebar';
import { CreateDesignation } from './createDesignation';

const items = [
  {
    title: 'Fields Settings',
    icon: <IconSettings size={24} />,
    href: AUTH_SETTINGS_FIELDS,
    hoverable: true,
  },
  {
    title: 'Designations',
    href: window.location.pathname,
    hoverable: false,
  },
];

const Designations = () => {
  const { t } = useTranslation();
  const colHelper = createColumnHelper<TDesignation>();
  const theme = useMantineTheme();

  const defaultQuery = {
    name: '',
  };
  const { filters, setFilters } = useFilter({ defaultQuery });

  const handleClearFilters = () => {
    setFilters({ name: '' });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery,
  );

  const handleEdit = (id: string) => {
    modals.open({
      modalId: 'add-designations',
      size: 'lg',
      title: null,
      withCloseButton: false,
      children: (
        <CreateDesignation
          title={t('designationConfig.editDesignation.title')}
          desc={t('designationConfig.editDesignation.desc')}
          editMode="edit"
          mode="edit"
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
        title: t('designationConfig.deleteDesignation.title'),
        desc: t('designationConfig.deleteDesignation.desc'),
        id: id,
        url: '/designations/',
        successMessage: t('designationConfig.createDesignation.successText'),
        errorMessage: t('designationConfig.createDesignation.errorText'),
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
          status === true ? 'Deactivate Designation' : 'Activate Designation',
        desc: 'Users will no longer be able to select this designation during registration Existing users linked to this designation will remain unaffected',
        id: id,
        successMessage: 'Designation Status is successfully updated!',
        errorMessage: '  Error Updating the designation status!',
        status: status,
        deActivateButton: 'Deactivate Designation',
        activateButton: 'Activate Designation',
        url: `/designations/${id}`,
      },
    });
  };

  const columns = [
    colHelper.display({
      id: 's.n',
      header: 'S.N',
      enableSorting: true,
      cell: ({ row }) => (
        <Text c="dimmed" fz="caption_m">
          {row.index + 1}
        </Text>
      ),
    }),
    colHelper.accessor('name', {
      header: 'Name',
      enableSorting: true,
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
        const { is_active } = row.original;
        return (
          <Menu width={220} shadow="md" withArrow>
            <Menu.Target>
              <ActionIcon
                variant="default"
                size="lg"
                radius="md"
                data-testid="designation-actions-button"
              >
                <IconDots size={20} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconEdit size={20} />}
                onClick={() => handleEdit(row.original.id as string)}
                data-testid="edit-designation-menu-item"
              >
                Edit Designation
              </Menu.Item>
              <Menu.Item
                leftSection={<IconAlertHexagonOff size={20} />}
                onClick={() => handleStatus(String(row.original.id), is_active)}
                data-testid="status-designation-menu-item"
              >
                {is_active === true ? 'Deactivate' : 'Activate'}
              </Menu.Item>

              <Menu.Item
                leftSection={<IconTrash size={20} />}
                onClick={() => handleDelete(String(row.original.id))}
                data-testid="delete-designation-menu-item"
              >
                Remove Designation
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        );
      },
    }),
  ];

  return (
    <Sidebar>
      <Paper bg="white" radius="md" p={rem(24)} w={'100%'}>
        <Breadcrumbs
          separator={<IconChevronsRight />}
          separatorMargin="xs"
          mt="xs"
        >
          {items.map((item, index) => (
            <Group key={index} gap="xs">
              {item.icon}
              {/* Underline on hover in CSS: no hook needed per item */}
              <Text
                fz="body_l"
                fw={600}
                component={Link}
                to={item.href}
                className={
                  item.hoverable
                    ? 'no-underline hover:underline'
                    : 'no-underline'
                }
              >
                {item.title}
              </Text>
            </Group>
          ))}
        </Breadcrumbs>
        <ScrollAreaAutosize
          mx="auto"
          w="full"
          mah="calc(100vh - 232px)"
          scrollbars="y"
          offsetScrollbars="present"
        >
          <List<TDesignation>
            noData={<NoData notFoundMessage="No Designation found.." />}
            title=""
            columns={columns as ColumnDef<TDesignation>[]}
            listHeader={
              <Group justify="space-between" mb="md">
                <SearchInput
                  value={filters?.name || ''}
                  onChange={(value) => setFilters({ name: value })}
                  placeholder="Ssearch for designation..."
                  data-testid="designation-search-input"
                />
                {showClearFilters && (
                  <ClearFilterButton onClick={handleClearFilters} size="sm" />
                )}
                <Button
                  variant="default"
                  leftSection={<IconPlus size={20} />}
                  fz="body_s"
                  radius="sm"
                  data-testid="add-designation-button"
                  onClick={() => {
                    modals.open({
                      modalId: 'add-designations',
                      size: 'lg',
                      title: null,
                      withCloseButton: false,
                      padding: 'xs',
                      children: (
                        <CreateDesignation
                          title={t('designationConfig.createDesignation.title')}
                          desc={t('designationConfig.createDesignation.desc')}
                          subDesc={t(
                            'designationConfig.createDesignation.subDesc',
                          )}
                          editMode="create"
                        />
                      ),
                      centered: true,
                    });
                  }}
                >
                  Add Designation
                </Button>
              </Group>
            }
            url="/designations/"
          />
        </ScrollAreaAutosize>
      </Paper>
    </Sidebar>
  );
};

export default Designations;
