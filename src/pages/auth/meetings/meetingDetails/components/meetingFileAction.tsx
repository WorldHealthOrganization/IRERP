import { Button } from '@mantine/core';
import { IconDownload } from '@tabler/icons-react';
import { useState } from 'react';
import downloadAuthFile from '@libs/downloadAuthFile';

type TMeetingFileActionProps = {
  url?: string | null;
  label: string;
};

export default function MeetingFileAction({
  url,
  label,
}: TMeetingFileActionProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  if (!url) return null;

  return (
    <Button
      w="fit-content"
      size="xs"
      variant="light"
      leftSection={<IconDownload size={14} />}
      loading={isDownloading}
      onClick={async () => {
        setIsDownloading(true);
        try {
          await downloadAuthFile(url, 'download');
        } finally {
          setIsDownloading(false);
        }
      }}
    >
      {label}
    </Button>
  );
}
