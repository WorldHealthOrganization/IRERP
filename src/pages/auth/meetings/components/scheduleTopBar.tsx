import {
  Box,
  Button,
  Group,
  HoverCard,
  Paper,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useRolePermission } from '@utils/rolePermissions';
import { useNavigate, useParams } from 'react-router-dom';
import { TProtocolsQuery } from '../hooks/useProtocols';

interface IScheduleTopBar {
  meetingsData: TProtocolsQuery;
  ircId: string;
  title?: string;
  desc?: string;
  buttonText?: string;
  scheduleUrl: string;
  disabledMessage?: string;
}

export default function ScheduleTopBar({
  meetingsData,
  title,
  desc,
  buttonText,
  scheduleUrl,
  disabledMessage,
}: IScheduleTopBar) {
  const navigate = useNavigate();
  const { ircId } = useParams<{ ircId: string }>();

  const meetings = meetingsData?.data?.data?.data?.results || [];
  const latestMeeting = meetings[0];
  // One open meeting at a time: a draft being prepared or one already scheduled
  const isDisabled = ['scheduled', 'draft'].includes(latestMeeting?.status);

  const { role } = useRolePermission({ ircId });

  return (
    <>
      <Paper bg="white" radius="xl" p="md" mb="md">
        <Group justify="space-between" align="flex-start">
          <Stack gap={rem(4)}>
            <Title order={6}>{title}</Title>

            <Text c="dimmed" fz="body_s">
              {desc}
            </Text>
          </Stack>

          <HoverCard width={300} shadow="md" withArrow>
            <HoverCard.Target>
              <Box>
                {['secretary', 'secretary_admin'].includes(role) &&
                  meetingsData?.data?.data?.data?.results?.length > 0 && (
                    <Button
                      onClick={() => navigate(scheduleUrl)}
                      disabled={isDisabled}
                      size="md"
                    >
                      {buttonText}
                    </Button>
                  )}
              </Box>
            </HoverCard.Target>
            {isDisabled && (
              <HoverCard.Dropdown>
                <Text size="caption_l" c="dimmed">
                  {disabledMessage}
                </Text>
              </HoverCard.Dropdown>
            )}
          </HoverCard>
        </Group>
      </Paper>
    </>
  );
}
