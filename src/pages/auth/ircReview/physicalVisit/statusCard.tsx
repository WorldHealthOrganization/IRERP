import { TPhysicalVisit } from '@/validations/physicalVisit.validation';
import MediaPreviewAction from '@components/MediaPreviewAction';
import ProtectedImage from '@components/ProtectedImage';
import Translation from '@components/Translation';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Badge,
  Card,
  Divider,
  Grid,
  Group,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconFileText, IconNotes } from '@tabler/icons-react';
import React from 'react';

interface VisitCardProps {
  visit: TPhysicalVisit;
  is_superuser?: boolean;
}

const StatusCard = ({ visit, is_superuser }: VisitCardProps) => {
  const theme = useMantineTheme();

  return (
    <Card
      style={{
        borderTopRightRadius: 'var(--mantine-radius-lg)',
        borderBottomLeftRadius: 'var(--mantine-radius-lg)',
        borderBottomRightRadius: 'var(--mantine-radius-lg)',
        borderTopLeftRadius: 0,
      }}
      shadow="xs"
      bg="gray.0"
    >
      {visit?.description && (
        <Group align="flex-start" gap={rem(14)}>
          <IconNotes size={18} color="gray" />

          <Stack gap={0}>
            <Text fw={600} size="caption_l" c="dimmed">
              {visit.status === 'cancelled' ? (
                <Translation tkey="cancelCardStatus.title" />
              ) : visit.status === 'pending' ? (
                <Translation tkey="pendingCardStatus.title" />
              ) : (
                <Translation tkey="completeCardStatus.title" />
              )}
            </Text>
            <Text size="caption_l" fw={400} c={'#0F132499'}>
              "{' '}
              {visit?.description
                ? visit?.description.charAt(0).toUpperCase() +
                  visit?.description.slice(1)
                : ''}{' '}
              "
            </Text>
          </Stack>
        </Group>
      )}

      {visit.status !== 'completed' && (
        <>
          {visit?.description && <Divider my="md" />}
          <Stack gap="0">
            <Text fz="caption_m" fw={500}>
              {visit.status === 'cancelled' ? (
                <Translation tkey="cancelCardStatus.cancelledBy" />
              ) : visit.status === 'pending' ? (
                <Translation tkey="pendingCardStatus.initiatedBy" />
              ) : (
                <Translation tkey="completeCardStatus.performedBy" />
              )}
            </Text>
            <Text fz="caption_m" c="dimmed">
              {visit?.created_by_name}
            </Text>
          </Stack>
        </>
      )}

      {Array.isArray(visit.files) && visit.files.length > 0 && (
        <React.Fragment>
          <Divider my="sm" />
          <Grid gutter="xs">
            {visit.files.map((image, index) => {
              const fileTypes = new Set(['pdf', 'docx', 'doc', 'docm']);
              const fileExtension = image.file?.split('.').pop()?.toLowerCase();
              const isFile = fileExtension
                ? fileTypes.has(fileExtension)
                : false;

              return (
                <>
                  {isFile && (
                    <Card
                      bg="none"
                      key={index}
                      shadow="0"
                      w="100%"
                      px="0"
                      py={rem(4)}
                    >
                      <Badge
                        tt="none"
                        size="lg"
                        variant="outline"
                        bg="white"
                        onClick={() => downloadAuthFile(image?.file)}
                        fw={500}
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
        </React.Fragment>
      )}

      {visit.status === 'completed' && (
        <>
          <Divider my="sm" />
          <Group justify="space-between" w="75%">
            <Stack gap="0">
              <Text fz="caption_m" fw={500}>
                <Translation tkey="completeCardStatus.completedBy" />
              </Text>
              <Text fz="caption_m" c="dimmed">
                {visit?.created_by_name}
              </Text>
            </Stack>
            <Stack gap="0">
              <Text fz="caption_m" fw={500}>
                <Translation tkey="completeCardStatus.performedBy" />
              </Text>
              <Text fz="caption_m" c="dimmed">
                {visit?.visit_performed_by}
              </Text>
            </Stack>

            <Stack gap="0">
              <Text fz="caption_m" fw={500}>
                <Translation tkey="completeCardStatus.visitedOn" />
              </Text>
              <Text fz="caption_m" c="dimmed">
                {visit?.date}
              </Text>
            </Stack>

            {is_superuser && Number(visit?.amount_paid) > 0 && (
              <Stack gap="0">
                <Text fz="caption_m" fw={500}>
                  <Translation tkey="completeCardStatus.amountPaid" />
                </Text>
                <Text fz="caption_m" c="dimmed">
                  {visit?.currency}: {visit?.amount_paid}
                </Text>
              </Stack>
            )}
          </Group>
        </>
      )}
    </Card>
  );
};

export default StatusCard;
