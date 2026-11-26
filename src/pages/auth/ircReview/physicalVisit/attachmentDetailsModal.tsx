import { TPhysicalVisit } from '@/validations/physicalVisit.validation';
import MediaPreviewAction from '@components/MediaPreviewAction';
import ProtectedImage from '@components/ProtectedImage';
import Translation from '@components/Translation';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  ActionIcon,
  Badge,
  Card,
  Grid,
  Group,
  Paper,
  rem,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconFileText, IconX } from '@tabler/icons-react';
import { ReactNode } from 'react';

interface attachmentDetailModalProps {
  title: string | ReactNode;
  desc: string | ReactNode;
  images: TPhysicalVisit;
  first_name?: string;
  last_name?: string;
}

const AttachmentDetailsModal = ({
  title,
  desc,
  images,
  first_name,
  last_name,
}: attachmentDetailModalProps) => {
  const theme = useMantineTheme();
  return (
    <Card>
      <Group justify="space-between">
        <Text fz="body_l" fw={500}>
          {title}
        </Text>
        <ActionIcon
          variant="subtle"
          onClick={() => modals.close('attachment-modal')}
          classNames={{ root: 'border-[var(--mantine-color-gray-4)]' }}
          c="gray.6"
          bg="gray.0"
          aria-label="Close modal"
          radius={theme.radius.md}
          style={{
            border: 'none',
          }}
        >
          <IconX size={16} stroke={2} />
        </ActionIcon>
      </Group>
      <Text fz="body_s" c="dimmed" mb={rem(16)}>
        {typeof desc === 'string'
          ? `" ${desc.charAt(0).toUpperCase() + desc.slice(1)} "`
          : desc}
      </Text>
      <Paper bg="gray.0" p={rem(16)} mb={rem(16)}>
        <Text fz="caption_l" c="dimmed" mb={rem(16)}>
          <Translation tkey="physicalVisit.attachment.title" />
        </Text>
        <Grid gutter="xs">
          {Array.isArray(images) &&
            images.length > 0 &&
            images.map((image, index) => {
              const fileTypes = new Set(['pdf', 'docx', 'doc', 'docm']);
              const fileExtension = image.file?.split('.').pop()?.toLowerCase();
              const isFile = fileExtension
                ? fileTypes.has(fileExtension)
                : false;

              return (
                <>
                  {isFile && (
                    <Card bg="none" shadow="0" w="100%" px="0" py={rem(4)}>
                      <Badge
                        fw={400}
                        size="lg"
                        tt="none"
                        variant="outline"
                        bg="white"
                        onClick={() =>
                          downloadAuthFile(image.file, 'preview', image.title)
                        }
                        leftSection={<IconFileText size={16} color="blue" />}
                        style={{
                          border: '1px solid transparent',
                          borderColor: 'gray',
                          boxShadow: theme.shadows.xs,
                          cursor: 'pointer',
                        }}
                      >
                        {image.title}
                      </Badge>
                    </Card>
                  )}

                  {!isFile && (
                    <Grid.Col key={index} span={2}>
                      <MediaPreviewAction
                        src={image.file}
                        fileName={image.title}
                      >
                        <ProtectedImage
                          type="image"
                          radius="md"
                          w="100%"
                          h={70}
                          src={image.file}
                          fit="cover"
                        />
                      </MediaPreviewAction>
                    </Grid.Col>
                  )}
                </>
              );
            })}
        </Grid>
      </Paper>
      <Group gap="xs">
        <ProtectedImage
          type="avatar"
          color="cyan"
          radius={theme.radius.xxl}
          fz="body_m"
          size="sm"
        >
          {`${first_name?.[0] ?? ''}${last_name?.[0] ?? ''}`}
        </ProtectedImage>

        <Text fz="caption_l" c="dimmed">
          {first_name} {last_name}
        </Text>
      </Group>
    </Card>
  );
};

export default AttachmentDetailsModal;
