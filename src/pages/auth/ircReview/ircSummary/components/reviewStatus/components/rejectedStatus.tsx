import { IListReponse } from '@/interface/api.interface';
import { TIrcReject } from '@/validations/ircDecline.validation';
import useFetch from '@hooks/useFetch';
import {
  Avatar,
  Button,
  Card,
  Center,
  Group,
  Image,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import rejected from '../../../../../../../assets/rejected.png';

export default function RejectedStatus() {
  const theme = useMantineTheme();
  const { id } = useParams();

  const ircRejectDetails = useFetch<'get', IListReponse<TIrcReject>>(
    `/irc/reject/?irc=${id}`,
    'get',
    {},
  );

  return (
    <Center
      bg="red.0"
      style={{
        border: '1px solid transparent',
        borderColor: theme.colors.red[7],
        borderRadius: theme.radius.md,
      }}
      p={rem(40)}
    >
      <Stack gap={'sm'} w="75%" align="center" ta="center">
        <Image
          src={rejected}
          width={100}
          height={100}
          fit="contain"
          style={{ width: '120px', height: '120px' }}
        />
        <Stack gap={0}>
          <Text fz="body_l" fw={500}>
            Submission Rejected
          </Text>
          <Text fz="body_s" c="dimmed">
            Your IRC submission was reviewed but did not meet the current
            registration criteria.
          </Text>
        </Stack>
        {Array.isArray(ircRejectDetails?.data?.data?.results) &&
          ircRejectDetails?.data?.data.results.map((detail) => (
            <>
              <Group gap={rem(2)}>
                <Avatar
                  src={detail.profile_image || undefined}
                  alt="Profile Image"
                  size="sm"
                >
                  {!detail.profile_image &&
                    detail.rejected_by_name?.charAt(0).toUpperCase()}
                </Avatar>

                <Text fz="caption_l">{detail?.rejected_by_name}</Text>
                <Button
                  fz="caption_m"
                  variant="subtle"
                  bg="transparent"
                  fw={500}
                  c="dimmed"
                  leftSection={<IconCalendar size={16} />}
                >
                  Rejected on: {dayjs(detail.created_at).format('YYYY/DD/MM')}
                </Button>
              </Group>

              <Card w={450} bg="white" p={rem(16)} shadow="0">
                <Text fz="caption_l" fw={500} ta="left">
                  Notes:
                </Text>
                <Text
                  c="dimmed"
                  fz="body_s"
                  ta="left"
                  size="xs"
                  fw={300}
                  truncate
                  w="100%"
                  miw={0}
                  style={{
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                  }}
                >
                  {detail.remarks}
                </Text>
              </Card>
            </>
          ))}
      </Stack>
    </Center>
  );
}
