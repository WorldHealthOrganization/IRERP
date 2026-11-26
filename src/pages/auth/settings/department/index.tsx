import List from '@components/List';
import {
  ActionIcon,
  Badge,
  Box,
  Breadcrumbs,
  Button,
  Group,
  Menu,
  Stack,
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

import { AUTH_SETTINGS_FIELDS } from '@/route-names';
import { TDepartment } from '@/validations/department.validation';
import { SearchInput } from '@components/SearchInput';
import ClearFilterButton from '@components/ClearFilterButton';
import NoData from '@components/Table/NoData';
import Translation from '@components/Translation';
import useFilter from '@hooks/useFilter';
import useTranslation from '@hooks/useTranslation';
import { hasActiveFilters } from '@utils/activeFilters';
import { Link } from 'react-router-dom';
import Sidebar from '../platformConfig/components/Sidebar';
import { CreateDepartment } from './createDepartment';

const items = [
  {
    title: 'Fields Settings',
    icon: <IconSettings size={24} />,
    href: AUTH_SETTINGS_FIELDS,
    hoverable: true,
  },
  {
    title: 'Departments',
    href: window.location.pathname,
    hoverable: false,
  },
];

const Department = () => {
  const { t } = useTranslation();

  const colHelper = createColumnHelper<TDepartment>();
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
      modalId: 'add-department',
      size: 'lg',
      title: null,
      withCloseButton: false,
      children: (
        <CreateDepartment
          title={t('departmentConfig.editDepartment.title')}
          desc={t('departmentConfig.editDepartment.desc')}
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
        title: t('departmentConfig.deleteDepartment.title'),
        desc: t('departmentConfig.deleteDepartment.desc'),
        id: id,
        url: '/departments/',
        successMessage: t('departmentConfig.createDepartment.successText'),
        errorMessage: t('departmentConfig.createDepartment.errorText'),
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
          status === true ? 'Deactivate Department' : 'Activate Department',
        desc: 'Users will no longer be able to select this department during registration Existing users linked to this department will remain unaffected',
        id: id,
        successMessage: 'Department Status is successfully updated!',
        errorMessage: '  Error Updating the department status!',
        status: status,
        activateButton: 'Activate Department',
        deActivateButton: 'Deactivate Department',
        url: `/departments/${id}`,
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
                data-testid="department-actions-button"
              >
                <IconDots size={20} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconEdit size={20} />}
                onClick={() => handleEdit(row.original.id as string)}
                data-testid="edit-department-menu-item"
              >
                Edit Department
              </Menu.Item>
              <Menu.Item
                leftSection={<IconAlertHexagonOff size={20} />}
                onClick={() => handleStatus(String(row.original.id), is_active)}
                data-testid="status-department-menu-item"
              >
                {is_active === true ? 'Deactivate' : 'Activate'}
              </Menu.Item>

              <Menu.Item
                leftSection={<IconTrash size={20} />}
                onClick={() => handleDelete(String(row.original.id))}
                data-testid="delete-department-menu-item"
              >
                Remove Department
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        );
      },
    }),
  ];

  return (
    <Sidebar>
      <Stack style={{ flex: 1, minHeight: 0 }} p="md">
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
        <Box w="100%" style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
          <List<TDepartment>
            noData={<NoData notFoundMessage="No Department found.." />}
            title=""
            columns={columns as ColumnDef<TDepartment>[]}
            listHeader={
              <Group justify="space-between" mb="md">
                <SearchInput
                  value={filters?.name || ''}
                  onChange={(value) => setFilters({ name: value })}
                  placeholder={t('departmentConfig.placeholderText')}
                  test-id="department-search-input"
                />
                {showClearFilters && (
                  <ClearFilterButton onClick={handleClearFilters} size="sm" />
                )}
                <Button
                  variant="default"
                  leftSection={<IconPlus size={20} />}
                  fz="body_s"
                  radius="sm"
                  onClick={() => {
                    modals.open({
                      modalId: 'add-department',
                      size: 'lg',
                      title: null,
                      withCloseButton: false,
                      padding: 'xs',
                      children: (
                        <CreateDepartment
                          title={t('departmentConfig.createDepartment.title')}
                          desc={t('departmentConfig.createDepartment.desc')}
                          subDesc={t(
                            'departmentConfig.createDepartment.subDesc',
                          )}
                          editMode="create"
                        />
                      ),
                      centered: true,
                    });
                  }}
                >
                  <Translation tkey="departmentConfig.btnText" />
                </Button>
              </Group>
            }
            url="/departments/"
          />
        </Box>
      </Stack>
    </Sidebar>
  );
};

export default Department;
