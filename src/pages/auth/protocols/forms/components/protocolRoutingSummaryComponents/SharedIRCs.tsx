import { IResponse } from '@/interface/api.interface';
import {
  IProtocolIRC,
  ProtocolFormParams,
} from '@/interface/protocol.interface';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Badge, Box, Card, Group, rem, Text, ThemeIcon } from '@mantine/core';
import { IconBuilding } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { SharedIRCsSkeleton } from './components/SharedIRCsSkeleton';

export default function SharedIRCs() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolFormParams>();
  const sharedIRCsQueryData = useFetch<'get', IResponse<IProtocolIRC>>(
    `/protocols/routing/?protocol=${id}`,
    'get',
    {
      enabled: !!id,
    },
  );
  if (sharedIRCsQueryData?.isLoading) return <SharedIRCsSkeleton />;

  const sharedIRCs = sharedIRCsQueryData?.data?.data?.site_ircs || [];

  if (sharedIRCsQueryData?.isError || sharedIRCs?.length === 0) return;

  return (
    <Box mt={rem(16)} w="full">
      <Text fz="caption_l" fw={500}>
        {t('protocols.steps.protocolRoutingSummary.sharedIRCs.title')}
      </Text>
      <Text fz="caption_l" fw={400} c="dimmed">
        {t('protocols.steps.protocolRoutingSummary.sharedIRCs.desc')}
      </Text>
      <Card mt={rem(8)} bg="gray.0" radius="xl" p={rem(16)} w="full">
        {sharedIRCs.map((item, index) => (
          <Group justify="space-between" key={index} w="full">
            <Group gap={rem(4)} align="center" justify="flex-start">
              <ThemeIcon size={16} variant="subtle" c="gray">
                <IconBuilding />
              </ThemeIcon>
              <Text
                fz="caption_l"
                fw={500}
                c="gray"
                truncate
                maw={rem(380)}
                title={item?.name}
                className="whitespace-nowrap overflow-hidden text-ellipsis"
              >
                {item?.name || '-'}
              </Text>
            </Group>
            <Badge
              tt="none"
              variant="default"
              bg="gray.1"
              size="lg"
              c="gray"
              fz="caption_m"
              fw={500}
              maw={rem(150)}
              title={item?.country}
              className="whitespace-nowrap overflow-hidden text-ellipsis"
            >
              {item?.country || '-'}
            </Badge>
          </Group>
        ))}
      </Card>
    </Box>
  );
}
