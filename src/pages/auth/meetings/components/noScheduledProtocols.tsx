import noMeetingsScheduled from '@/assets/empty-state.png';
import { Button, Image, Stack, Text } from '@mantine/core';
import { useRolePermission } from '@utils/rolePermissions';
import { useNavigate } from 'react-router-dom';

interface INoScheduleMeeting {
  ircId: string;
  title?: string;
  desc?: string;
  url: string;
  buttonText?: string;
}

export default function NoScheduledProtocols({
  title,
  desc,
  url,
  buttonText,
  ircId,
}: INoScheduleMeeting) {
  const navigate = useNavigate();
  const { role } = useRolePermission({ ircId });

  return (
    <Stack gap="xs" w="50%" mx="auto" align="center">
      <Image src={noMeetingsScheduled} w={150} h={150} />
      <Text fz="body_l" fw={500}>
        {title}
      </Text>
      <Text fz="body_s" c="dimmed">
        Schedule a new meeting to review protocols with the full board.
      </Text>
      <Text fz="caption_l" c="dimmed">
        {desc}
      </Text>
      {['secretary', 'secretary_admin'].includes(role) && (
        <Button fz="body_s" w="fit-content" onClick={() => navigate(url)}>
          {buttonText}
        </Button>
      )}
    </Stack>
  );
}
