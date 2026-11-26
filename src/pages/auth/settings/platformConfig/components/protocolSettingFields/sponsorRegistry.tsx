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
  ScrollAreaAutosize,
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

import Translation from '@components/Translation';
import useFilter from '@hooks/useFilter';
// import { AUTH_SETTINGS } from '..';
import { Sponsor } from '@/validations/sponsorRegistry.validation';
import { SearchInput } from '@components/SearchInput';
import ClearFilterButton from '@components/ClearFilterButton';
import NoData from '@components/Table/NoData';
import useTranslation from '@hooks/useTranslation';
import { hasActiveFilters } from '@utils/activeFilters';
import Sidebar from '../Sidebar';
import { CreateSponsorRegistry } from './createSponsorRegistry';

const items = [
  {
    title: 'Protocol Settings',
    icon: <IconSettings size={24} />,
    hoverable: true,
  },
  {
    title: 'Sponsor Registry',
    href: window.location.pathname,
    hoverable: false,
  },
];
const SponsorRegistry = () => {
  const colHelper = createColumnHelper<Sponsor>();
  const { t } = useTranslation();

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
      modalId: 'sponsor-registry',
      size: 'lg',
      title: null,
      withCloseButton: false,
      children: (
        <CreateSponsorRegistry
          title={t('sponsorConfig.editSponsor.title')}
          desc={t('sponsorConfig.editSponsor.desc')}
          editMode="edit"
          mode="edit"
          id={id}
          editId={id}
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
        title: t('sponsorConfig.deleteSponsor.title'),
        desc: t('sponsorConfig.deleteSponsor.desc'),
        id: id,
        successMessage: t('sponsorConfig.deleteSponsor.successText'),
        errorMessage: t('sponsorConfig.deleteSponsor.errorText'),
        url: '/protocols/sponsor-registry/',
      },
    });
  };
  const handleStatus = (id: string, is_active: boolean) => {
    modals.openContextModal({
      modal: 'status',
      withCloseButton: false,
      centered: true,
      innerProps: {
        title: is_active
          ? t('sponsorConfig.status.deactivate')
          : t('sponsorConfig.status.activate'),
        desc: t('sponsorConfig.status.deactivateDesc'),
        id: id,
        successMessage: t('sponsorConfig.statusSponsor.successText'),
        errorMessage: t('sponsorConfig.statusSponsor.errorText'),
        status: is_active,
        url: `/protocols/sponsor-registry/${id}`,
      },
    });
  };

  const columns = [
    colHelper.display({
      id: 'sn',
      header: 'S.N',
      cell: ({ row, table }) => {
        const pageIndex = table.getState().pagination.pageIndex;
        const pageSize = table.getState().pagination.pageSize;
        return (
          <Text c="dimmed" fz="caption_m">
            {pageIndex * pageSize + row.index + 1}
          </Text>
        );
      },
    }),

    colHelper.display({
      id: 'name',
      header: 'Name',
      cell: ({ row }) => {
        const { name } = row.original;
        return (
          <Group gap="xs" wrap="nowrap" w="250px">
            <Stack gap={2}>
              <Text size="caption_l" c="gray.5">
                {name}
              </Text>
            </Stack>
          </Group>
        );
      },
    }),
    colHelper.display({
      id: 'address',
      header: 'Address',
      cell: ({ row }) => {
        const { address, state } = row.original;
        return (
          <Group gap="xs" wrap="nowrap" w="250px">
            <Stack gap={2}>
              <Text size="caption_l" c="gray.5">
                {state}
                {state ? ',' : ''} {address}
              </Text>
            </Stack>
          </Group>
        );
      },
    }),

    colHelper.accessor('is_active', {
      header: 'Status',

      cell: (info) => {
        const value = info.getValue();
        const bgColor = value ? theme.colors.green[1] : theme.colors.orange[1];
        const color = value ? theme.colors.green[10] : theme.colors.orange[10];
        return (
          <Badge bg={bgColor} variant="filled" c={color} size="sm">
            {value ? 'Active' : 'Inactive'}
          </Badge>
        );
      },
    }),
    colHelper.display({
      id: 'actions',

      cell: ({ row }) => {
        return (
          <Menu width={200} shadow="md" withArrow>
            <Menu.Target>
              <ActionIcon variant="default" size="lg" radius="md">
                <IconDots size={20} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconEdit size={20} />}
                onClick={() => handleEdit(String(row.original.id))}
              >
                Edit Sponsor Registry
              </Menu.Item>
              <Menu.Item
                leftSection={<IconAlertHexagonOff size={20} />}
                onClick={() =>
                  handleStatus(
                    String(row.original.id),
                    row.original.is_active as boolean,
                  )
                }
              >
                {row.original.is_active ? 'Deactivate' : 'Activate'}
              </Menu.Item>

              <Menu.Item
                leftSection={<IconTrash size={20} />}
                onClick={() => handleDelete(String(row.original.id))}
              >
                Remove Sponsor Registry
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
        <Breadcrumbs separator={<IconChevronsRight />} mt="xs">
          {items.map((item, index) => {
            return (
              <Group key={index} gap="xs">
                {item.icon}
                <Text fz="body_l" fw={600}>
                  {item.title}
                </Text>
              </Group>
            );
          })}
        </Breadcrumbs>
        <ScrollAreaAutosize
          mx="auto"
          w="full"
          mah="calc(100vh - 232px)"
          scrollbars="y"
          offsetScrollbars="present"
        >
          <List<Sponsor>
            noData={<NoData notFoundMessage="No Sponsor Registry found.." />}
            title=""
            columns={columns as ColumnDef<Sponsor>[]}
            listHeader={
              <Group justify="space-between" mb="md">
                <SearchInput
                  value={filters?.name || ''}
                  onChange={(value) => setFilters({ name: value })}
                  placeholder="search for sponsor registry.."
                />
                {showClearFilters && (
                  <ClearFilterButton onClick={handleClearFilters} size="sm" />
                )}
                <Button
                  leftSection={<IconPlus size={20} />}
                  fz="body_s"
                  radius="sm"
                  variant="default"
                  onClick={() => {
                    modals.open({
                      modalId: 'sponsor-registry',
                      size: 'lg',
                      title: null,
                      withCloseButton: false,
                      padding: 'xs',

                      children: (
                        <CreateSponsorRegistry
                          title={t('sponsorConfig.createSponsor.title')}
                          desc={t('sponsorConfig.createSponsor.desc')}
                          editMode="create"
                        />
                      ),
                      centered: true,
                    });
                  }}
                >
                  <Translation tkey="sponsorConfig.btnText" />
                </Button>
              </Group>
            }
            url="/protocols/sponsor-registry"
          />
        </ScrollAreaAutosize>
      </Paper>
    </Sidebar>
  );
};

export default SponsorRegistry;
