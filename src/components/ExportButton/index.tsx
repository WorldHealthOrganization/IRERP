import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Button } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDownload } from '@tabler/icons-react';
import { useState } from 'react';

interface ExportResponse {
  download_url: string;
  expires_in_hours: number;
  records: number;
}

const PAGINATION_KEYS = [
  'offset',
  'limit',
  'sort_by',
  'order',
  'pageIndex',
  'pageSize',
];

interface RegistryExportButtonProps {
  exportUrl: string;
  searchParams: string;
  filename: string;
}

export default function RegistryExportButton({
  exportUrl,
  searchParams,
  filename,
}: RegistryExportButtonProps) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams(searchParams);
      PAGINATION_KEYS.forEach((key) => params.delete(key));
      const query = params.toString();
      const url = `${exportUrl}${query ? `?${query}` : ''}`;
      const res = await cax(null, { noAuth: true }).get<
        IResponse<ExportResponse>
      >(url);
      const { download_url } = res.data.data;

      if (!download_url) {
        notifications.show({
          message: 'No matching records found for the given criteria.',
          color: 'yellow',
        });
        return;
      }

      await downloadAuthFile(download_url, 'download', filename);
    } catch {
      notifications.show({
        message: 'Failed to export data. Please try again.',
        color: 'red',
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Button
      variant="light"
      size="xs"
      leftSection={<IconDownload size={14} />}
      loading={exporting}
      onClick={handleExport}
    >
      Export excel
    </Button>
  );
}
