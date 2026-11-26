import { ROLES } from '@/constants/protocols';
import {
  IProtocolActivityTimeline,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import TextValue from '@components/ViewComponents/TextValue';
import {
  Avatar,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  Timeline,
} from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconPointFilled } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';

export default function ProtocolTimelineItem({
  data,
}: {
  data: IProtocolActivityTimeline;
}) {
  const params = useParams<ProtocolReviewParams>();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const { isSubmitterRole } = useProtocolReviewUtils({
    protocolId: params.id,
  });

  return (
    <>
      <Timeline.Item
        bullet={<IconPointFilled color="blue" size={20} />}
        title={
          <Text size="caption_m" fw={400}>
            {dayjs(new Date(data?.date)).format(dateFormat)}
          </Text>
        }
      >
        <Paper
          withBorder
          p="sm"
          shadow="none"
          className="rounded-tl-[14px] rounded-tr-[14px] rounded-br-[14px] rounded-bl-[0px]"
        >
          <Stack align="flex-start" gap={rem(4)}>
            <Group gap="xs">
              <Avatar
                size="sm"
                radius="xl"
                name={
                  isSubmitterRole
                    ? data?.created_by_role === ROLES.SUBMITTER
                      ? data?.created_by?.fullname
                      : undefined
                    : data?.created_by?.fullname
                }
                color="blue"
                src={
                  isSubmitterRole
                    ? data?.created_by_role === ROLES.SUBMITTER
                      ? data?.created_by?.image
                      : undefined
                    : data?.created_by?.image
                }
              />
              <Text fz="caption_l" fw={500}>
                {isSubmitterRole
                  ? data?.created_by_role === ROLES.SUBMITTER
                    ? data?.created_by?.fullname
                    : 'Anonymous'
                  : data?.created_by?.fullname}
              </Text>
            </Group>
            <TextValue label="" value={data?.summary || '-'} />
          </Stack>
        </Paper>
      </Timeline.Item>
    </>
  );
}
