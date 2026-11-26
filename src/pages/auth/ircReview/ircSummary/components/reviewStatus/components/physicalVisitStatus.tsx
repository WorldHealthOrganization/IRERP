import { IListReponse } from '@/interface/api.interface';
import { TPhysicalVisit } from '@/validations/physicalVisit.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import {
  Box,
  Button,
  Card,
  Group,
  Image,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import CancelPhysicalVisit from '@pages/auth/ircReview/physicalVisit/cancelPhysicalVisitModal';
import CompletePhysicalVisit from '@pages/auth/ircReview/physicalVisit/competePhysicalVisitModal';
import { IconCalendar, IconRosetteDiscountCheck } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import scheduled from '../../../../../../../assets/scheduled.png';

export default function PhysicalVisitStatus() {
  const theme = useMantineTheme();
  const { settings } = usePlatformSettings();
  const { id } = useParams();
  const { checkPermission } = useRolePermission({ ircId: id });

  const ircPhysicalVisit = useFetch<'get', IListReponse<TPhysicalVisit>>(
    `/physical-visits/`,
    'get',
    {
      enabled: !!id,
    },
  );

  return (
    <Card
      withBorder={false}
      py={rem(50)}
      bg="purple.0"
      style={{
        border: '1px solid transparent',
        borderColor: theme.colors.purple[7],
      }}
      radius={theme.radius.xl}
    >
      <Stack gap="xs" align="center">
        <Image src={scheduled} w={100} height={100} fit="contain" />
        <Text fz="body_l">Physical Visit Scheduled</Text>
        <Text fz="body_s">
          This {settings?.erc_name} has been scheduled for a physical visit.
        </Text>
        <Stack gap={0} ta="center">
          <Text fz="caption_l" c="dimmed">
            If the visit is no longer required, you can cancel it.
          </Text>
          <Text fz="caption_l" c="dimmed">
            Once the visit is completed, mark it as done and upload any relevant
            documents.
          </Text>
        </Stack>
        <Button
          bg="transparent"
          variant="subtle"
          fz="caption_m"
          c="dimmed"
          leftSection={<IconCalendar />}
          style={{
            pointerEvents: 'none',
          }}
        >
          Scheduled for:{' '}
          {dayjs(
            ircPhysicalVisit?.data?.data?.results?.[0]?.scheduled_date,
          ).format('YYYY/MM/DD')}
        </Button>
        {!!ircPhysicalVisit?.data?.data?.results[0]?.description && (
          <Card
            shadow="false"
            bg="white"
            radius={theme.radius.md}
            p={rem(16)}
            w="50%"
            mb="xs"
          >
            <Text fz="caption_l" fw={500}>
              Notes:
            </Text>
            <Box
              style={{
                maxHeight: '120px', // or any height you want
                overflowY: 'auto',
              }}
            >
              <Text c="dimmed" fz="body_s" style={{ whiteSpace: 'pre-wrap' }}>
                {ircPhysicalVisit?.data?.data?.results[0]?.description ??
                  ircPhysicalVisit?.data?.data?.results[0]?.description}
              </Text>
            </Box>
          </Card>
        )}

        {checkPermission(['super_admin']) && (
          <Group>
            <Button
              variant="light"
              onClick={() =>
                modals.open({
                  modalId: 'cancel-visit',
                  size: 'md',
                  children: <CancelPhysicalVisit ircAction="cancelled" />,
                  centered: true,
                  padding: 0,
                  withCloseButton: false,
                })
              }
              bg={'purple.1'}
              fz="body_s"
              fw={500}
              size="md"
            >
              Cancel physical visit
            </Button>
            <Button
              size="md"
              variant="default"
              fz="body_s"
              fw={500}
              leftSection={<IconRosetteDiscountCheck size={22} color="gray" />}
              onClick={() =>
                modals.open({
                  modalId: 'complete-visit',
                  size: 'md',
                  children: <CompletePhysicalVisit ircAction="completed" />,
                  centered: true,
                  padding: 0,
                  withCloseButton: false,
                })
              }
            >
              Mark as done
            </Button>
          </Group>
        )}
      </Stack>
    </Card>
  );
}
