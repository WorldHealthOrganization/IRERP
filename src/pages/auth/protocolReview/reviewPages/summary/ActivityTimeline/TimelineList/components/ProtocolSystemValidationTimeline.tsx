import { IListReponse } from '@/interface/api.interface';
import {
  IProtocolSystemValidation,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import {
  Button,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Timeline,
} from '@mantine/core';
import {
  IconBoltFilled,
  IconClockHour8,
  IconPointFilled,
} from '@tabler/icons-react';
import { isEmptyArray } from '@utils/array.utils';
import { useParams } from 'react-router-dom';
import { handleProtocolSystemValidationOpen } from './ProtocolSystemValidationModal';

export default function ProtocolSystemValidationTimeline() {
  const { id } = useParams<ProtocolReviewParams>();
  const systemValidations = useFetch<
    'get',
    IListReponse<IProtocolSystemValidation>
  >(`/protocols/about/${id}/system-validation/`, 'get', {
    enabled: !!id,
  });

  if (isEmptyArray(systemValidations?.data?.data?.results)) {
    return;
  }

  return (
    <>
      <Timeline.Item bullet={<IconPointFilled color="blue" size={20} />}>
        <Paper
          withBorder
          p="sm"
          bg="orange.1"
          className="rounded-tl-[14px] rounded-tr-[14px] rounded-br-[14px] rounded-bl-[0px]"
        >
          <Group gap="xs" mb="xs">
            <ThemeIcon radius="100%" size={24} p={rem(4)} bg="blue">
              <IconBoltFilled color="white" />
            </ThemeIcon>
            <Text c="gray" fw={400} size="caption_m">
              <Translation tkey="protocolReview.tabs.summary.timeline.systemValidationTitle" />
            </Text>
          </Group>
          <Stack align="flex-start" gap={rem(4)}>
            <Text fw={500} size="caption_l">
              <Translation tkey="protocolReview.tabs.summary.timeline.systemValidationSubtitle" />
            </Text>
            <Text size="caption_m" fw={400} c="dimmed">
              <Translation tkey="protocolReview.tabs.summary.timeline.systemValidationText" />
            </Text>
            <Button
              variant="default"
              bg="white"
              size="xs"
              fs="caption_m"
              h={rem(22)}
              w="auto"
              radius="lg"
              leftSection={<IconClockHour8 size={16} color="gray" />}
              fw={500}
              type="button"
              onClick={() =>
                handleProtocolSystemValidationOpen(
                  systemValidations?.data?.data?.results || [],
                )
              }
            >
              <Translation tkey="protocolReview.tabs.summary.timeline.systemValidationButtonLabel" />
            </Button>
          </Stack>
        </Paper>
      </Timeline.Item>
    </>
  );
}
