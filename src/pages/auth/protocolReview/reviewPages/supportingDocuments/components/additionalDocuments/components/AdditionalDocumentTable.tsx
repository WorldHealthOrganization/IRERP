import {
  IAdditionalDocument,
  IGrandProtocol,
} from '@/interface/protocol.interface';
import Table from '@components/Table';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Button, rem, Text, ThemeIcon } from '@mantine/core';
import { IconFileInvoice } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { formatDate, isValidDate } from '@utils/date.utils';
import { t } from '@utils/translation';
import { UploadResponse } from '@utils/uploadFile';

const protocolColumnHelper = createColumnHelper<IAdditionalDocument>();

export default function AdditionalDocumentTable({
  data,
}: {
  data: IGrandProtocol['supporting_documents']['additional_documents'];
}) {
  return (
    <Table
      data={data}
      columns={[
        protocolColumnHelper.accessor('title', {
          id: 'title',
          header: t(
            'protocolReview.tabs.supportingDocuments.additionalDocuments.columns.title',
          ),
          cell: ({ row }) => {
            return (
              <Text
                fz="caption_l"
                maw={rem(400)}
                fw={400}
                truncate
                title={row.original?.title}
              >
                {row.original?.title || '-'}
              </Text>
            );
          },
        }),
        protocolColumnHelper.display({
          id: 'file',
          header: t(
            'protocolReview.tabs.supportingDocuments.additionalDocuments.columns.file',
          ),
          cell: ({ row }) => {
            const uploadResponse = row.original?.files as UploadResponse[];
            return (
              <Text
                fz="caption_l"
                maw={rem(400)}
                fw={400}
                truncate
                title={uploadResponse?.[0]?.title}
              >
                {uploadResponse?.[0]?.title || '-'}
              </Text>
            );
          },
        }),
        protocolColumnHelper.display({
          id: 'uploaded_at',
          header: t(
            'protocolReview.tabs.supportingDocuments.additionalDocuments.columns.uploadedAt',
          ),
          cell: ({ row }) => {
            const uploadResponse = row.original?.files as UploadResponse[];
            const uploadedAt = uploadResponse?.[0]?.created_at;
            return (
              <Text fz="caption_l" fw={400} c="dimmed">
                {isValidDate(uploadedAt) ? formatDate(uploadedAt) : '-'}
              </Text>
            );
          },
        }),
        protocolColumnHelper.display({
          id: 'download',
          cell: ({ row }) => {
            const uploadResponse = row.original?.files as UploadResponse[];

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
                onClick={() => {
                  downloadAuthFile(uploadResponse?.[0]?.file);
                }}
                size="xs"
              >
                {t(
                  'protocolReview.tabs.supportingDocuments.additionalDocuments.downloadButtonLabel',
                )}
              </Button>
            );
          },
        }),
      ]}
    />
  );
}
