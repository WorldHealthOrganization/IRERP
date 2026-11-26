import { Stack } from '@mantine/core';
import { UploadResponse } from '@utils/uploadFile';
import ProtocolFile from './ProtocolFile';

export interface ProtocolFileProps extends UploadResponse {
  original_name: string;
  version: string;
  renamed_name: string;
}

export default function OldProtocolFiles({
  files,
}: {
  files: ProtocolFileProps[];
}) {
  if (!files.length) return;

  return (
    <Stack>
      {files?.map((item, i) => (
        <ProtocolFile key={i} file={item} />
      ))}
    </Stack>
  );
}
