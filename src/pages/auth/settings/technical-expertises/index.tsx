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
import { TechExpertise } from '@/validations/expertise.validations';
import { SearchInput } from '@components/SearchInput';
import ClearFilterButton from '@components/ClearFilterButton';
import NoData from '@components/Table/NoData';
import Translation from '@components/Translation';
import useFilter from '@hooks/useFilter';
import useTranslation from '@hooks/useTranslation';
import { hasActiveFilters } from '@utils/activeFilters';
import { Link } from 'react-router-dom';
import Sidebar from '../platformConfig/components/Sidebar';
import { CreateExpertise } from './createTechnicalExpertise';

const items = [
  {
    title: 'Fields Settings',
    icon: <IconSettings size={24} />,
    href: AUTH_SETTINGS_FIELDS,
    hoverable: true,
  },
  {
    title: 'Technical Expertises',
    href: window.location.pathname,
    hoverable: false,
  },
];

const TechnicalExpertises = () => {
  const { t } = useTranslation();
  const colHelper = createColumnHelper<TechExpertise>();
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
      modalId: 'technical-expertise',
      size: 'lg',
      title: null,
      withCloseButton: false,
      children: (
        <CreateExpertise
          title={t('expertiseConfig.editExpertise.title')}
          desc={t('expertiseConfig.editExpertise.desc')}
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
        title: t('expertiseConfig.deleteExpertise.title'),
        desc: t('expertiseConfig.deleteExpertise.desc'),
        id: id,
        url: '/technical-expertises/',
        successMessage: t('expertiseConfig.createExpertise.successText'),
        errorMessage: t('expertiseConfig.createExpertise.errorText'),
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
            ? 'Deactivate Technical Expertise'
            : 'Activate Technical Expertise',
        desc: 'Users will no longer be able to select this technical expertise during registration Existing users linked to this technical expertise will remain unaffected',
        id: id,
        successMessage: 'Technical Expertise Status is successfully updated!',
        errorMessage: '  Error Updating the technical expertise status!',
        activateButton: 'Activate Technical Expertise',
        deActivateButton: 'Deactivate Technical Expertise',
        status: status,
        url: `/technical-expertises/${id}`,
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
    colHelper.accessor('name', {
      header: 'Expertise Name',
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
          <Menu width={280} shadow="md" withArrow>
            <Menu.Target>
              <ActionIcon variant="default" size="lg" radius="md">
                <IconDots size={20} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconEdit size={20} />}
                onClick={() => handleEdit(row.original.id as string)}
              >
                Edit Technical Expertise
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
                Remove Technical Expertise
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
          <List<TechExpertise>
            noData={<NoData notFoundMessage="No Technical Expertise found.." />}
            title=""
            columns={columns as ColumnDef<TechExpertise>[]}
            listHeader={
              <Group justify="space-between" mb="md">
                <SearchInput
                  value={filters?.name || ''}
                  onChange={(value) => setFilters({ name: value })}
                  placeholder={t('expertiseConfig.placeholderText')}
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
                      modalId: 'technical-expertise',
                      size: 'lg',
                      title: null,
                      withCloseButton: false,
                      padding: 'xs',
                      children: (
                        <CreateExpertise
                          title={t('expertiseConfig.createExpertise.title')}
                          desc={t('expertiseConfig.createExpertise.desc')}
                          subDesc={t('expertiseConfig.createExpertise.subDesc')}
                          editMode="create"
                        />
                      ),
                      centered: true,
                    });
                  }}
                >
                  <Translation tkey="expertiseConfig.btnText" />
                </Button>
              </Group>
            }
            url="/technical-expertises/"
          />
        </ScrollAreaAutosize>
      </Paper>
    </Sidebar>
  );
};

export default TechnicalExpertises;
