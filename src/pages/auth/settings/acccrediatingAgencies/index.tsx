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
  useMantineTheme,
} from '@mantine/core';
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
import { TAccrediation } from '@/validations/accrediation.validation';
import { SearchInput } from '@components/SearchInput';
import ClearFilterButton from '@components/ClearFilterButton';
import NoData from '@components/Table/NoData';
import Translation from '@components/Translation';
import useFilter from '@hooks/useFilter';
import useTranslation from '@hooks/useTranslation';
import { modals } from '@mantine/modals';
import { hasActiveFilters } from '@utils/activeFilters';
import { Link } from 'react-router-dom';
import Sidebar from '../platformConfig/components/Sidebar';
import { CreateAgency } from './createAgency';

const items = [
  {
    title: 'Fields Settings',
    icon: <IconSettings size={24} />,
    href: AUTH_SETTINGS_FIELDS,
    hoverable: true,
  },
  {
    title: 'Accrediting Agencies',
    href: window.location.pathname,
    hoverable: false,
  },
];

const AccrediatingAgencies = () => {
  const { t } = useTranslation();

  const theme = useMantineTheme();
  const colHelper = createColumnHelper<TAccrediation>();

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
      modalId: 'add-agency',
      size: 'lg',
      title: null,
      withCloseButton: false,
      children: (
        <CreateAgency
          title={t('accrediationConfig.editAccrediatingAgency.title')}
          desc={t('accrediationConfig.editAccrediatingAgency.desc')}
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
        title: t('accrediationConfig.deleteAccrediatingAgency.title'),
        desc: t('accrediationConfig.deleteAccrediatingAgency.desc'),
        id: id,
        url: '/accrediting-agencies/',
        successMessage: t(
          'accrediationConfig.createAccrediatingAgency.successText',
        ),
        errorMessage: t(
          'accrediationConfig.createAccrediatingAgency.errorText',
        ),
      },
    });
  };

  const handleStatus = (id: string, status: boolean | string) => {
    modals.openContextModal({
      modal: 'status',
      withCloseButton: false,
      centered: true,
      innerProps: {
        title: status === true ? 'Deactivate Agency' : 'Activate Agency',
        desc: 'Users will no longer be able to select this agency during registration Existing users linked to this agency will remain unaffected',
        id: id,
        successMessage: 'Accrediting Agency Status is successfully updated!',
        errorMessage: '  Error Updating the Accrediting agency status!',
        status: status,
        activateButton: 'Activate Agency',
        deActivateButton: 'Deactivate Agency',
        url: `/accrediting-agencies/${id}`,
      },
    });
  };

  const columns = [
    colHelper.accessor('name', {
      header: 'Accrediting Agency',
      enableSorting: true,
    }),

    colHelper.accessor('is_active', {
      header: 'Status',
      enableSorting: true,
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
              <ActionIcon
                variant="default"
                size="lg"
                radius="md"
                data-testid="agency-menu-button"
                aria-label="agency options"
              >
                <IconDots size={20} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconEdit size={20} />}
                onClick={() => handleEdit(row.original.id as string)}
              >
                Edit Agency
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
                Remove Agency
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
        <List<TAccrediation>
          noData={<NoData notFoundMessage="No Accrediating Agency found.." />}
          title=""
          columns={columns as ColumnDef<TAccrediation>[]}
          listHeader={
            <Group justify="space-between" mb="md">
              <SearchInput
                value={filters?.name || ''}
                onChange={(value) => setFilters({ name: value })}
                placeholder="Search for a agency name"
              />
              {showClearFilters && (
                <ClearFilterButton onClick={handleClearFilters} size="sm" />
              )}
              <Button
                variant="filled"
                leftSection={<IconPlus size={20} />}
                fz="body_s"
                radius="lg"
                onClick={() => {
                  modals.open({
                    modalId: 'add-agency',
                    size: 'lg',
                    title: null,
                    withCloseButton: false,

                    padding: 'xs',
                    children: (
                      <CreateAgency
                        title={t(
                          'accrediationConfig.createAccrediatingAgency.title',
                        )}
                        desc={t(
                          'accrediationConfig.createAccrediatingAgency.desc',
                        )}
                        subDesc={t(
                          'accrediationConfig.createAccrediatingAgency.subDesc',
                        )}
                        editMode="create"
                      />
                    ),
                    centered: true,
                  });
                }}
              >
                <Translation tkey="accrediationConfig.btnText" />
              </Button>
            </Group>
          }
          url="/accrediting-agencies/"
        />
      </Paper>
    </Sidebar>
  );
};

export default AccrediatingAgencies;
