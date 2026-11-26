import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Button, Menu } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconChevronDown, IconDownload } from '@tabler/icons-react';
import { clearObject } from '@utils/objectUtils';
import { useState } from 'react';

export interface IExportOption {
  label: string;
  /** API endpoint returning { download_url } */
  url: string;
  params?: Record<string, string | number | boolean | undefined | null>;
  fileName: string;
}

/** Download an Excel export (the API returns a short-lived download URL). */
export async function downloadExcel({ url, params, fileName }: IExportOption) {
  try {
    const res = await cax().get<IResponse<{ download_url: string }>>(url, {
      params: clearObject(params ?? {}),
    });
    await downloadAuthFile(res.data.data.download_url, 'download', fileName);
  } catch {
    notifications.show({ color: 'yellow', message: 'Nothing to export.' });
  }
}

/** One export as a button, several as a menu. */
export default function ExportExcelButton({
  options,
}: {
  options: IExportOption[];
}) {
  const [exporting, setExporting] = useState(false);
  const run = async (option: IExportOption) => {
    setExporting(true);
    await downloadExcel(option);
    setExporting(false);
  };

  if (options.length === 1) {
    return (
      <Button
        size="xs"
        radius="md"
        variant="default"
        leftSection={<IconDownload size={16} />}
        loading={exporting}
        onClick={() => run(options[0])}
      >
        {options[0].label}
      </Button>
    );
  }

  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <Button
          size="xs"
          radius="md"
          variant="default"
          leftSection={<IconDownload size={16} />}
          rightSection={<IconChevronDown size={14} />}
          loading={exporting}
          data-testid="export-menu"
        >
          Export
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        {options.map((option) => (
          <Menu.Item key={option.label} onClick={() => run(option)}>
            {option.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
