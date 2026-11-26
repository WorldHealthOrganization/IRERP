import { IListReponse } from '@/interface/api.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import { TCmsPage } from '@/validations/cmsPage.validation';
import Actions from '@components/List/Actions';
import Table from '@components/Table';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Button, Paper, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconPlus } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import Sidebar from '../platformConfig/components/Sidebar';
import CmsPageModal from './cmsPageModal';

const CmsPage = () => {
  const { t } = useTranslation();

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) {
      appshellOption.navbar.width = 350;
    }
  });
  //this is a testing page..
  const cmsData = useFetch<'get', IListReponse<TCmsPage>>(
    `/cms-pages/`,
    'get',
    {},
  );

  const colHelper = createColumnHelper<Record<string, unknown>>();
  const handleEdit = (id: string) => {
    modals.open({
      modalId: 'cms_modal',
      centered: true,
      withCloseButton: false,
      size: 'lg',
      children: <CmsPageModal mode="edit" id={id} editMode="edit" />,
    });
  };

  const handleDelete = (id: string) => {
    modals.openContextModal({
      modal: 'delete',
      withCloseButton: false,
      centered: true,
      innerProps: {
        title: t('cmsPage.delete.title'),
        desc: t('cmsPage.delete.desc'),
        id: id,
        successMessage: t('cmsPage.notification.success.text'),
        errorMessage: t('cmsPage.notification.error.text'),
        url: '/cms-pages/',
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
    colHelper.accessor('title', {
      header: 'Page Title',
    }),
    colHelper.accessor('page_type', {
      header: 'Page Type',
      cell: ({ row }) => {
        const value = row.original.page_type as string;

        return (
          <Text fz="caption_l">
            {value
              .split('_')
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ')}
          </Text>
        );
      },
    }),
    colHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <Actions
          actions={[
            {
              type: 'edit',
              tooltip: 'Edit',
              id: 'edit',
              onClick: () => handleEdit(row.original.id as string),
            },
            {
              type: 'delete',
              tooltip: 'Delete',
              id: 'delete',
              onClick: () => handleDelete(row.original.id as string),
            },
          ]}
        />
      ),
    }),
  ];

  return (
    <Sidebar>
      <Paper w="100%" ml="lg">
        <Button
          variant="default"
          leftSection={<IconPlus size={20} />}
          fz="body_s"
          radius="sm"
          onClick={() =>
            modals.open({
              modalId: 'cms_modal',
              size: 'lg',
              centered: true,
              withCloseButton: false,
              children: <CmsPageModal />,
            })
          }
        >
          <Translation tkey="cmsPage.button" />
        </Button>
        <Table data={cmsData?.data?.data?.results || []} columns={columns} />
      </Paper>
    </Sidebar>
  );
};

export default CmsPage;
