import { IResearchRegistry } from '@/interface/protocol.interface';
import {
  Badge,
  Box,
  Button,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconBuildingHospital,
  IconCalendarEvent,
  IconCalendarCheck,
  IconUsers,
} from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import React from 'react';
import { StatusBadge, hasValue } from './registry.utils';

export interface ResearchRegistryHeaderProps {
  protocol: IResearchRegistry;
  onBack: () => void;
}

/** "Jan 1, 2027 – Apr 1, 2027": first enrollment to completion */
const studyPeriod = (protocol: IResearchRegistry) => {
  const start = formatDate(protocol.first_enrollment_date);
  const end = formatDate(protocol.completion_date);
  return start || end ? [start, end].filter(Boolean).join(' – ') : null;
};

function Fact({
  icon,
  color,
  label,
  value,
}: {
  icon: React.ReactNode;
  color: string;
  label: string;
  value?: React.ReactNode;
}) {
  return (
    <Paper p="sm" radius="md" withBorder>
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <ThemeIcon
          size={34}
          radius="md"
          variant="light"
          color={color}
          style={{ flexShrink: 0 }}
        >
          {icon}
        </ThemeIcon>
        <Box style={{ minWidth: 0 }}>
          <Text fz="caption_m" c="dimmed">
            {label}
          </Text>
          <Text
            fz="caption_l"
            fw={600}
            c={hasValue(value) ? 'black' : 'dimmed'}
            lineClamp={2}
          >
            {hasValue(value) ? value : '-'}
          </Text>
        </Box>
      </Group>
    </Paper>
  );
}

export const ResearchRegistryHeader: React.FC<ResearchRegistryHeaderProps> = ({
  protocol,
  onBack,
}) => {
  const title = protocol.scientific_title || protocol.public_title;
  const showPublicTitle =
    hasValue(protocol.public_title) &&
    protocol.public_title !== protocol.scientific_title;

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="md">
        <Stack gap={6} style={{ minWidth: 0 }}>
          <Group gap={6}>
            <Badge size="sm" variant="light" tt="none" c="blue.9" bg="blue.1">
              {protocol.registry_number || protocol.protocol_num}
            </Badge>
            <StatusBadge status={protocol.approval_status} />
            {protocol.protocol_status_label && (
              <Badge size="sm" variant="light" tt="none" c="teal.9" bg="teal.1">
                {protocol.protocol_status_label}
              </Badge>
            )}
            {protocol.protocol_type && (
              <Badge size="sm" variant="light" tt="none" c="gray.8" bg="gray.1">
                {protocol.protocol_type}
              </Badge>
            )}
            {protocol.is_clinical_trial && (
              <Badge
                size="sm"
                variant="light"
                tt="none"
                c="green.9"
                bg="green.1"
              >
                Clinical Trial
              </Badge>
            )}
          </Group>
          <Title order={5} c="black" style={{ lineHeight: 1.35 }}>
            {title}
          </Title>
          {showPublicTitle && (
            <Text fz="caption_l" c="dimmed">
              Public title: {protocol.public_title}
            </Text>
          )}
        </Stack>
        <Button
          leftSection={<IconArrowLeft size={18} />}
          variant="outline"
          size="xs"
          radius="md"
          onClick={onBack}
          style={{ flexShrink: 0 }}
        >
          Back to Research Registry
        </Button>
      </Group>

      <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }} spacing="sm">
        <Fact
          icon={<IconCalendarCheck size={18} />}
          color="blue"
          label="Date of registration"
          value={formatDate(protocol.registration_date) || null}
        />
        <Fact
          icon={<IconBuildingHospital size={18} />}
          color="purple"
          label="Approving IRC"
          value={protocol.irc}
        />
        <Fact
          icon={<IconUsers size={18} />}
          color="teal"
          label="Recruitment status"
          value={protocol.recruitment_status?.split(':')[0]}
        />
        <Fact
          icon={<IconCalendarEvent size={18} />}
          color="orange"
          label="Study period"
          value={studyPeriod(protocol)}
        />
      </SimpleGrid>
    </Stack>
  );
};

export default ResearchRegistryHeader;
