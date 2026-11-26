import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import { Badge, Group, Stack, Text } from '@mantine/core';
import { IconBuildings } from '@tabler/icons-react';
import { isEmptyArray } from '@utils/array.utils';
import { useSelector } from 'react-redux';

export default function SiteIrcs() {
  const { routing } = useSelector(selectProtocolReview);
  if (isEmptyArray(routing?.site_ircs?.value)) return null;
  return (
    <Stack>
      <Text size="caption_l" fw={600}>
        <Translation tkey="protocols.steps.protocolRoutingSummary.siteIrc.title" />
      </Text>
      {// In the review state each site IRC's fields are wrapped as { value }
      (
        routing?.site_ircs?.value as unknown as
          | { name?: { value?: string }; country?: { value?: string } }[]
          | undefined
      )?.map((item, index) => (
        <Group key={index} gap={10}>
          <IconBuildings color="gray" size={16} />
          <Group key={index} gap={20} align="center">
            <Text c={'dimmed'} size="caption_l" key={index}>
              {item.name?.value}
            </Text>
            <Badge
              radius="xl"
              size="xs"
              fz="caption_m"
              fw={500}
              c="gray"
              bg="gray.1"
            >
              {item.country?.value}
            </Badge>
          </Group>
        </Group>
      ))}
    </Stack>
  );
}
