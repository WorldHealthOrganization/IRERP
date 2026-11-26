import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Button } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import useReportFilters from '@pages/auth/reportsAndAnalytics/hooks/useReportFilters';
import { IconDownload } from '@tabler/icons-react';
import { useState } from 'react';

export default function ExportExcel() {
  const { query } = useReportFilters();
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const url = `/protocols/about/excel${query}`;
      const res = await cax().get<
        IResponse<{
          download_url: string;
          expires_in_hours: number;
          records: number;
        }>
      >(url);
      const { download_url } = res.data.data;

      if (!download_url) {
        notifications.show({
          message: 'No matching research found for the given criteria.',
          color: 'yellow',
        });
        return;
      }

      await downloadAuthFile(
        download_url,
        'download',
        `all-protocols-${new Date().toISOString().split('T')[0]}`,
      );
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
      size="xs"
      radius="md"
      variant="default"
      leftSection={<IconDownload size={16} />}
      onClick={handleExport}
      loading={exporting}
      disabled={exporting}
    >
      Export
    </Button>
  );
}
