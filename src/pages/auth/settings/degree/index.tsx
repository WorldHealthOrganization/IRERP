import { TDegree } from '@/validations/degree.validation';
import ClearFilterButton from '@components/ClearFilterButton';
import List from '@components/List';
import {
  ActionIcon,
  Badge,
  Breadcrumbs,
  Button,
  Group,
  Menu,
  Paper,
  rem,
  Text,
  TextInput,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconAlertHexagonOff,
  IconChevronsRight,
  IconDots,
  IconEdit,
  IconPlus,
  IconSearch,
  IconSettings,
  IconTrash,
} from '@tabler/icons-react';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';

import Translation from '@components/Translation';
import useFilter from '@hooks/useFilter';
import { hasActiveFilters } from '@utils/activeFilters';
import { Link } from 'react-router-dom';
// import { AUTH_SETTINGS } from '..';
import { AUTH_SETTINGS_FIELDS } from '@/route-names';
import NoData from '@components/Table/NoData';
import useTranslation from '@hooks/useTranslation';
import Sidebar from '../platformConfig/components/Sidebar';
import { CreateDegree } from './createDegree';

const items = [
  {
    title: 'Fields Settings',
    icon: <IconSettings size={24} />,
    href: AUTH_SETTINGS_FIELDS,
    hoverable: true,
  },
  {
    title: 'Degree',
    href: window.location.pathname,
    hoverable: false,
  },
];
const Degree = () => {
  const { t } = useTranslation();
  const colHelper = createColumnHelper<TDegree>();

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
      modalId: 'add-degree',
      size: 'lg',
      title: null,
      withCloseButton: false,
      children: (
        <CreateDegree
          title={t('degreeConfig.editDegree.title')}
          desc={t('degreeConfig.editDegree.desc')}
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
        title: t('degreeConfig.deleteDegree.title'),
        desc: t('degreeConfig.deleteDegree.desc'),
        id: id,
        successMessage: t('degreeConfig.createDegree.successText'),
        // errorMessage: t('degreeConfig.createDegree.errorText'),
        errorMessage: t('degreeConfig.createDegree.errorText'),
        url: '/degrees/',
      },
    });
  };

  const handleStatus = (id: string, status: boolean | string) => {
    modals.openContextModal({
      modal: 'status',
      withCloseButton: false,
      centered: true,
      innerProps: {
        title: status === true ? 'Deactivate Degree' : 'Activate Degree',
        desc: 'Users will no longer be able to select this degree during registration Existing users linked to this degree will remain unaffected',
        id: id,
        successMessage: 'Degree Status is successfully updated!',
        errorMessage: '  Error Updating the degree status!',
        status: status,
        activateButton: 'Activate Degree',
        deActivateButton: 'Deactivate Degree',
        url: `/degrees/${id}`,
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
      header: 'Degree Name',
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
          <Menu width={200} shadow="md" withArrow>
            <Menu.Target>
              <ActionIcon variant="default" size="lg" radius="md">
                <IconDots size={14} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconEdit size={20} />}
                onClick={() => handleEdit(row.original.id as string)}
              >
                Edit Degree
              </Menu.Item>
              <Menu.Item
                leftSection={<IconAlertHexagonOff size={20} />}
                onClick={() => handleStatus(String(row.original.id), is_active)}
              >
                {is_active === true ? 'Deactivate' : 'Activate'}
              </Menu.Item>

              <Menu.Item
                leftSection={<IconTrash size={20} />}
                onClick={() => handleDelete(String(row.original.id))}
              >
                Remove Degree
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
        <List<TDegree>
          title=""
          noData={<NoData notFoundMessage="No Degree found.." />}
          columns={columns as ColumnDef<TDegree>[]}
          listHeader={
            <Group justify="space-between" mb="md">
              <TextInput
                w={rem(420)}
                placeholder={t('degreeConfig.placeholderText')}
                leftSection={<IconSearch size={18} />}
                variant="filled"
                styles={{
                  input: {
                    backgroundColor: theme.colors.gray[0],
                  },
                }}
                value={filters?.name || ''}
                onChange={(e) => setFilters({ name: e.target.value })}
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
                    modalId: 'add-degree',
                    size: 'lg',
                    title: null,
                    withCloseButton: false,
                    padding: 'xs',
                    children: (
                      <CreateDegree
                        title={t('degreeConfig.createDegree.title')}
                        desc={t('degreeConfig.createDegree.desc')}
                        subDesc={t('degreeConfig.createDegree.subDesc')}
                        editMode="create"
                      />
                    ),
                    centered: true,
                  });
                }}
              >
                <Translation tkey="degreeConfig.btnText" />
              </Button>
            </Group>
          }
          url="/degrees/"
        />
      </Paper>
    </Sidebar>
  );
};

export default Degree;
