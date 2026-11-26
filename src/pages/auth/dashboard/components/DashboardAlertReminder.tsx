import { Anchor, Box, Card, Flex, Group, Stack, Text } from '@mantine/core';
import { IconAlertCircleFilled } from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import { useState } from 'react';

interface DashboardAlertReminderProps {
  title: string;
  description: string;
  link: string;
  bgcolor: string;
  iconColor: string;
  date?: string | Date;
  actionTitle?: string;
}

export default function DashboardAlertReminder({
  title,
  description,
  link,
  bgcolor,
  iconColor,
  date,
  actionTitle,
}: DashboardAlertReminderProps) {
  const [expanded, setExpanded] = useState(false);
  const toggleExpanded = () => setExpanded((prev) => !prev);
  const formattedDate = formatDate(date);

  return (
    <>
      <Card radius="lg" p="sm" bg={bgcolor} withBorder>
        <Flex gap="xs" justify={'flex-start'} align="flex-start">
          <Box style={{ flexShrink: 0 }}>
            <IconAlertCircleFilled size={16} color={iconColor} />
          </Box>
          <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
            <Group
              justify="space-between"
              align="flex-start"
              gap="xs"
              wrap="nowrap"
            >
              <Text
                fw={600}
                size="sm"
                c="black"
                lineClamp={1}
                style={{ minWidth: 0 }}
              >
                {title}
              </Text>
              {formattedDate && (
                <Text
                  size="xs"
                  c="dimmed"
                  style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                >
                  {formattedDate}
                </Text>
              )}
            </Group>
            <Text size="xs" c="dimmed" lineClamp={expanded ? undefined : 2}>
              {description}
            </Text>
            {description.length > 100 && (
              <Text
                size="xs"
                fw={500}
                c="#da2d33"
                component="span"
                onClick={toggleExpanded}
                className="cursor-pointer hover:underline"
                style={{ width: 'fit-content' }}
              >
                {expanded ? 'Show less' : 'Show more'}
              </Text>
            )}
            <Anchor
              href={link}
              size="xs"
              fw={500}
              underline="always"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              {actionTitle} →
            </Anchor>
          </Stack>
        </Flex>
      </Card>
    </>
  );
}
