import ClearFilterButton from '@components/ClearFilterButton';
import List from '@components/List';
import {
  ActionIcon,
  Badge,
  Box,
  Breadcrumbs,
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
import { Training } from '@/validations/traning.validation';
import NoData from '@components/Table/NoData';
import useTranslation from '@hooks/useTranslation';
import Sidebar from '../platformConfig/components/Sidebar';
import { CreateTrainingCertificate } from './createTraning';

const items = [
  {
    title: 'Fields Settings',
    icon: <IconSettings size={24} />,
    href: AUTH_SETTINGS_FIELDS,
    hoverable: true,
  },
  {
    title: 'Training Certificate',
    href: window.location.pathname,
    hoverable: false,
  },
];
const TrainingCertificate = () => {
  const { t } = useTranslation();
  const colHelper = createColumnHelper<Training>(); //Training

  const theme = useMantineTheme();

  const defaultQuery = {
    label: '',
  };
  const { filters, setFilters } = useFilter({ defaultQuery });

  const handleClearFilters = () => {
    setFilters({ label: '' });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery,
  );

  const handleEdit = (id: string) => {
    modals.open({
      modalId: 'add-certificate',
      size: 'lg',
      title: null,
      withCloseButton: false,
      padding: 'xs',
      children: (
        <CreateTrainingCertificate
          title={t('trainingConfig.editTraining.title')}
          desc={t('trainingConfig.editTraining.desc')}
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
        title: t('trainingConfig.deleteTraining.title'),
        desc: t('trainingConfig.deleteTraining.desc'),
        id: id,
        url: '/training-certificates/',
        successMessage: t('trainingConfig.createTraining.successText'),
        errorMessage: t('trainingConfig.createTraining.errorText'),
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
          status === true ? 'Deactivate Certificate' : 'Activate Certificate',
        desc: 'Users will no longer be able to select this certificate during registration Existing users linked to this certificate will remain unaffected',
        id: id,
        successMessage: 'Certificate Status is successfully updated!',
        errorMessage: '  Error Updating the certificate status!',
        status: status,
        activateButton: 'Activate Certificate',
        deActivateButton: 'Deactivate Certificate',
        url: `/training-certificates/${id}`,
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
    colHelper.accessor('label', {
      header: 'Certificate Name',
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
                Edit Training Certificate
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
                Remove Training Certificate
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
          <List<Training>
            noData={
              <NoData notFoundMessage="No Training Certificate found.." />
            }
            title=""
            columns={columns as ColumnDef<Training>[]}
            listHeader={
              <Group justify="space-between" mb="md">
                <TextInput
                  w={rem(420)}
                  placeholder={t('trainingConfig.placeholderText')}
                  leftSection={<IconSearch size={18} />}
                  variant="filled"
                  styles={{
                    input: {
                      backgroundColor: theme.colors.gray[0],
                    },
                  }}
                  value={filters?.label || ''}
                  onChange={(e) => setFilters({ label: e.target.value })}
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
                      modalId: 'add-certificate',
                      size: 'lg',
                      title: null,
                      withCloseButton: false,
                      padding: 'xs',
                      children: (
                        <CreateTrainingCertificate
                          title={t('trainingConfig.createTraining.title')}
                          desc={t('trainingConfig.createTraining.desc')}
                          subDesc={t('trainingConfig.createTraining.subDesc')}
                          editMode="create"
                        />
                      ),
                      centered: true,
                    });
                  }}
                >
                  <Translation tkey="trainingConfig.btnText" />
                </Button>
              </Group>
            }
            url="/training-certificates/"
          />
        </Box>
      </Stack>
    </Sidebar>
  );
};
export default TrainingCertificate;
