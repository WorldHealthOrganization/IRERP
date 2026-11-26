import { IProtocolSystemValidation } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import {
  ActionIcon,
  Badge,
  Box,
  Card,
  Divider,
  Group,
  HoverCard,
  rem,
  ScrollAreaAutosize,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconBolt, IconX } from '@tabler/icons-react';
import React from 'react';

function ProtocolSystemValidationModal({
  data,
}: {
  data: IProtocolSystemValidation[];
}) {
  return (
    <Box p={rem(8)}>
      <ScrollAreaAutosize mah={rem(500)}>
        <Stack gap={rem(3)}>
          <Group justify="space-between">
            <Text size="body_l" fw={500}>
              <Translation tkey="protocolReview.tabs.summary.systemValidation.title" />
            </Text>
            <ActionIcon
              variant="default"
              bg="gray.0"
              size="md"
              radius="lg"
              onClick={() => modals.close('protocol-system-validation-modal')}
            >
              <IconX size={16} color="gray" />
            </ActionIcon>
          </Group>
          <Text fw={400} size="body_s" c="dimmed" mb="sm">
            <Translation tkey="protocolReview.tabs.summary.systemValidation.desc" />
          </Text>
          <Card radius="md" bg="orange.0" p={rem(16)}>
            {data?.map((issue, index) => (
              <React.Fragment key={index}>
                <Group justify="space-between" align="flex-start">
                  <Text fw={400} size="caption_l">
                    {issue?.title}
                  </Text>
                  <HoverCard withArrow shadow="md" width={180}>
                    <HoverCard.Target>
                      <Badge
                        variant="default"
                        bg="orange.2"
                        leftSection={<IconBolt size={14} color="orange" />}
                        size="sm"
                        c="orange"
                      >
                        <Translation tkey="protocolReview.tabs.summary.systemValidation.badgeLabel" />
                      </Badge>
                    </HoverCard.Target>
                    <HoverCard.Dropdown p="xs">
                      <Text fw={300} size="caption_m" c="dimmed">
                        <Translation tkey="protocolReview.tabs.summary.systemValidation.hoverText" />
                      </Text>
                    </HoverCard.Dropdown>
                  </HoverCard>
                </Group>
                {issue?.error?.map((error, index) => (
                  <Text fw={400} key={index} size="body_s" c="dimmed">
                    {error}
                  </Text>
                ))}
                {data?.length - 1 !== index && <Divider my="sm" />}
              </React.Fragment>
            ))}
          </Card>
        </Stack>
      </ScrollAreaAutosize>
    </Box>
  );
}

export function handleProtocolSystemValidationOpen(
  data: IProtocolSystemValidation[],
) {
  modals.open({
    modalId: 'protocol-system-validation-modal',
    size: rem(500),
    children: <ProtocolSystemValidationModal data={data} />,
    centered: true,
    withCloseButton: false,
  });
}
