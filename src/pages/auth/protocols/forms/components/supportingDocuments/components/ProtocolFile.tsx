import downloadAuthFile from '@libs/downloadAuthFile';
import {
  ActionIcon,
  Badge,
  Box,
  Card,
  Grid,
  Group,
  rem,
  Text,
} from '@mantine/core';
import { IconEye, IconFileInvoice } from '@tabler/icons-react';
import { UploadResponse } from '@utils/uploadFile';
import { format } from 'date-fns';

export default function ProtocolFile({
  file,
}: {
  file: UploadResponse & {
    original_name: string;
    version: string;
    renamed_name: string;
  };
}) {
  return (
    <Card
      padding="md"
      className="border border-l-4 border-l-[--mantine-color-blue-8] border-y-[--mantine-color-gray-1] border-r-[--mantine-color-gray-1]"
    >
      <Group justify="space-between" align="start" wrap="nowrap" gap={0}>
        <Group align="start" gap={rem(8)} flex={1} miw={0}>
          <IconFileInvoice size={24} color="blue" className="shrink-0" />

          <Grid grow gutter="sm" flex={1} miw={0}>
            <Grid.Col span="content" miw={0}>
              <Box>
                <Text size="xs" c="dimmed" fw={500}>
                  Version
                </Text>
                <Badge variant="default" ta="center" tt="none" size="sm">
                  {file?.version}
                </Badge>
              </Box>
            </Grid.Col>

            <Grid.Col span={4} miw={0}>
              <Box>
                <Text size="xs" c="dimmed" fw={500}>
                  Original File
                </Text>
                <Text
                  fz="caption_l"
                  fw={500}
                  truncate
                  title={file?.original_name}
                >
                  {file?.original_name}
                </Text>
              </Box>
            </Grid.Col>

            <Grid.Col span={4} miw={0}>
              <Box>
                <Text size="xs" c="dimmed" fw={500}>
                  Renamed Name
                </Text>
                <Text
                  fz="caption_l"
                  fw={500}
                  truncate
                  title={file?.renamed_name}
                >
                  {file?.renamed_name}
                </Text>
              </Box>
            </Grid.Col>

            <Grid.Col span="content" miw={0}>
              <Box>
                <Text size="xs" c="dimmed" fw={500}>
                  Uploaded
                </Text>
                <Text fz="caption_l" fw={500}>
                  {format(new Date(file?.created_at as string), 'MMM dd, yyyy')}
                </Text>
              </Box>
            </Grid.Col>
          </Grid>
        </Group>
        <ActionIcon
          variant="subtle"
          aria-label={`Preview ${file?.original_name}`}
          title="Preview"
          onClick={() => downloadAuthFile(file?.file)}
        >
          <IconEye size={16} stroke={2} color="gray" />
        </ActionIcon>
      </Group>
    </Card>
  );
}
