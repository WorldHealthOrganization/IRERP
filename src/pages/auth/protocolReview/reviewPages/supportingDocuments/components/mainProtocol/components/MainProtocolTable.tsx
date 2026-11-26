import { IProtocolHistory } from '@/interface/protocol.interface';
import Table from '@components/Table';
import NoData from '@components/Table/NoData';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Button, ThemeIcon } from '@mantine/core';
import { IconFileInvoice } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { t } from '@utils/translation';
import dayjs from 'dayjs';

const protocolColumnHelper = createColumnHelper<IProtocolHistory>();

export default function MainProtocolTable({
  data,
}: {
  data: IProtocolHistory[];
}) {
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;

  return (
    <Table
      data={data}
      noData={
        <NoData
          notFoundMessage={t(
            'protocolReview.tabs.supportingDocuments.mainProtocol.noData',
          )}
        />
      }
      columns={[
        protocolColumnHelper.accessor('version', {
          id: 'version',
          header: t(
            'protocolReview.tabs.supportingDocuments.mainProtocol.columns.version',
          ),
          cell: ({ row }) =>
            row.original?.version ? `V${row.original?.version}` : '-',
        }),
        protocolColumnHelper.accessor('created_at', {
          id: 'created_at',
          header: t(
            'protocolReview.tabs.supportingDocuments.mainProtocol.columns.createdAt',
          ),
          cell: ({ row }) =>
            row.original?.created_at
              ? dayjs(row.original?.created_at).format(dateFormat)
              : '-',
        }),
        protocolColumnHelper.display({
          id: 'file',
          cell: ({ row }) => {
            return (
              <Button
                variant="default"
                leftSection={
                  <ThemeIcon variant="subtle" size={16} c="blue">
                    <IconFileInvoice />
                  </ThemeIcon>
                }
                fz="caption_s"
                fw={500}
                onClick={() =>
                  downloadAuthFile(row?.original?.pdf_path as string)
                }
                size="xs"
              >
                {t(
                  'protocolReview.tabs.supportingDocuments.mainProtocol.downloadButtonLabel',
                )}
              </Button>
            );
          },
        }),
      ]}
    />
  );
}
