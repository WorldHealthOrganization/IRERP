import { IListReponse } from '@/interface/api.interface';
import { TPlatformConfiguration } from '@/validations/platform.validation';
import { TSystemValidationIssues } from '@/validations/systemIssues.validation';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import {
  ActionIcon,
  Button,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  Timeline,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconBoltFilled,
  IconClockHour8,
  IconPointFilled,
} from '@tabler/icons-react';
import { isEmptyArray } from '@utils/array.utils';
import { useParams } from 'react-router-dom';
import SystemValidationIssuesModal from '../../SystemValidationIssuesModal';

export default function SystemValidationTimeline({
  settingData,
}: {
  settingData: {
    settings: TPlatformConfiguration;
  };
}) {
  const { id } = useParams();
  const systemValidationIssues = useFetch<
    'get',
    IListReponse<TSystemValidationIssues>
  >(`/irc/${id}/system-validation/`, 'get', {
    enabled: !!id,
  });

  if (isEmptyArray(systemValidationIssues?.data?.data?.results)) return;

  return (
    <>
      <Timeline.Item bullet={<IconPointFilled color="blue" size={20} />}>
        <Paper
          withBorder
          p="sm"
          bg={'orange.1'}
          className="rounded-tl-[14px] rounded-tr-[14px] rounded-br-[14px] rounded-bl-[0px]"
        >
          <Group gap={'xs'} mb={'xs'}>
            <ActionIcon radius={'100%'} h={rem(18)} w={rem(18)} bg={'blue'}>
              <IconBoltFilled color="white" size={16} />
            </ActionIcon>
            <Text c="gray" fw={400} size="caption_m">
              <Translation tkey="activityTimeline.card.title" />
            </Text>
          </Group>
          <Stack align="flex-start" gap={rem(4)}>
            <Text fw={500} size="caption_l">
              <Translation tkey="activityTimeline.card.subTitle" />
            </Text>
            <Text size="caption_m" fw={400} c="dimmed">
              <Translation
                tkey="activityTimeline.card.description"
                options={{
                  IRC: settingData?.settings?.erc_name
                    ? settingData?.settings?.erc_name
                    : 'IRC',
                }}
              />
            </Text>
            <Button
              variant="default"
              bg={'white'}
              size="xs"
              fs={'caption_m'}
              h={rem(22)}
              w="auto"
              radius={'lg'}
              leftSection={<IconClockHour8 size={16} color="gray" />}
              fw={500}
              type="button"
              onClick={() =>
                modals.open({
                  modalId: 'system-validation-issues',
                  size: rem(500),
                  children: <SystemValidationIssuesModal />,
                  centered: true,
                  withCloseButton: false,
                })
              }
            >
              View Pending Issues
            </Button>
          </Stack>
        </Paper>
      </Timeline.Item>
    </>
  );
}
