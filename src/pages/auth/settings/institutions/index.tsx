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

import { Institution } from '@/validations/institution.validation';
import Translation from '@components/Translation';
import useFilter from '@hooks/useFilter';
import { Link } from 'react-router-dom';
// import { AUTH_SETTINGS } from '..';
import { AUTH_SETTINGS_FIELDS } from '@/route-names';
import ExpandableText from '@components/ExpandableText/expandableText';
import { SearchInput } from '@components/SearchInput';
import ClearFilterButton from '@components/ClearFilterButton';
import NoData from '@components/Table/NoData';
import useTranslation from '@hooks/useTranslation';
import { hasActiveFilters } from '@utils/activeFilters';
import Sidebar from '../platformConfig/components/Sidebar';
import { CreateInsitution } from './createInstitution';

const items = [
  {
    title: 'Fields Settings',
    icon: <IconSettings size={24} />,
    href: AUTH_SETTINGS_FIELDS,
    hoverable: true,
  },
  {
    title: 'Institutions',
    href: window.location.pathname,
    hoverable: false,
  },
];
const Institutions = () => {
  const colHelper = createColumnHelper<Institution>();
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
      modalId: 'institution',
      size: 'lg',
      title: null,
      withCloseButton: false,
      children: (
        <CreateInsitution
          title={t('institutionConfig.editInstitution.title')}
          desc={t('institutionConfig.editInstitution.desc')}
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
        title: t('institutionConfig.deleteInstitution.title'),
        desc: t('institutionConfig.deleteInstitution.desc'),
        id: id,
        successMessage: t('institutionConfig.createInstitution.successText'),
        errorMessage: t('institutionConfig.createInstitution.errorText'),
        url: '/institutions/',
      },
    });
  };
  const handleStatus = (id: string, status: string) => {
    modals.openContextModal({
      modal: 'status',
      withCloseButton: false,
      centered: true,
      innerProps: {
        title:
          status === 'active'
            ? t('institutionConfig.status.deactivate')
            : t('institutionConfig.status.activate'),
        desc: t('institutionConfig.status.deactivateDesc'),
        id: id,
        successMessage: t('institutionConfig.statusInstitution.successText'),
        errorMessage: t('institutionConfig.statusInstitution.errorText'),
        status: status,
        url: `/institutions/${id}`,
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
      header: 'Institution Name',
      cell: ({ row }) => {
        const text = row.original?.name || '-';

        return <ExpandableText characterLimit={50} width={240} text={text} />;
      },
    }),
    colHelper.display({
      id: 'address',
      header: 'Address',
      cell: ({ row }) => {
        const { city, street } = row.original;
        return (
          <Group gap="xs" wrap="nowrap">
            <Stack gap={2}>
              <Text size="caption_l" c="gray.5">
                {street}
                {street ? ',' : ''} {city}
              </Text>
            </Stack>
          </Group>
        );
      },
    }),

    colHelper.accessor('primary_email', {
      header: 'Email Address',
      enableSorting: true,
      cell: ({ row }) => {
        const { primary_email } = row.original;

        return (
          <Text fz="caption_l">
            {primary_email ? (
              <Text fz="caption_l" td="underline" c="blue.7">
                {primary_email}
              </Text>
            ) : (
              <Text>-</Text>
            )}
          </Text>
        );
      },
    }),

    colHelper.accessor('status', {
      header: 'Status',

      cell: (info) => {
        const value = info.getValue();
        const bgColor =
          value === 'active' ? theme.colors.green[1] : theme.colors.orange[1];
        const color =
          value === 'active' ? theme.colors.green[10] : theme.colors.orange[10];
        return (
          <Badge bg={bgColor} variant="filled" c={color} size="sm">
            {info.getValue() as string}
          </Badge>
        );
      },
    }),
    colHelper.display({
      id: 'actions',

      cell: ({ row }) => {
        const { status } = row.original;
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
                Edit Institution
              </Menu.Item>
              <Menu.Item
                leftSection={<IconAlertHexagonOff size={20} />}
                onClick={() =>
                  handleStatus(String(row.original.id), status as string)
                }
              >
                {status === 'active' ? 'Deactivate' : 'Activate'}
              </Menu.Item>

              <Menu.Item
                leftSection={<IconTrash size={20} />}
                onClick={() => handleDelete(String(row.original.id))}
              >
                Remove Institution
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
        <Breadcrumbs separator={<IconChevronsRight />} mt="xs">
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
          <List<Institution>
            noData={<NoData notFoundMessage="No Institutions found.." />}
            title=""
            columns={columns as ColumnDef<Institution>[]}
            listHeader={
              <Group justify="space-between" mb="md">
                <SearchInput
                  value={filters?.name || ''}
                  onChange={(value) => setFilters({ name: value })}
                  placeholder="Search for institution.."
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
                      modalId: 'institution',
                      size: 'lg',
                      title: null,
                      withCloseButton: false,
                      padding: 'xs',

                      children: (
                        <CreateInsitution
                          title={t('institutionConfig.createInstitution.title')}
                          desc={t('institutionConfig.createInstitution.desc')}
                          editMode="create"
                        />
                      ),
                      centered: true,
                    });
                  }}
                >
                  <Translation tkey="institutionConfig.btnText" />
                </Button>
              </Group>
            }
            url="/institutions/"
          />
        </Box>
      </Stack>
    </Sidebar>
  );
};

export default Institutions;
