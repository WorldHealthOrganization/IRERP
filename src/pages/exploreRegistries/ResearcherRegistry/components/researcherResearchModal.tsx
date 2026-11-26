import { formatInstitutionName } from '@utils/irc.utils';
import {
  ResearcherRegistry,
  ResearchInvolvementItem,
} from '@/validations/researcher.validation';
import {
  ActionIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Group,
  Paper,
  rem,
  ScrollAreaAutosize,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  DetailCard,
  InfoBlockRow,
  SectionHeader,
  StatusBadge,
  SubSectionTitle,
} from '@pages/researchRegistry/components/detailComponents/detail.utils';
import {
  IconArrowLeft,
  IconBuildingBank,
  IconCalendarEvent,
  IconChevronRight,
  IconInboxOff,
  IconMap,
  IconMicroscope,
  IconUserCheck,
  IconUserSearch,
  IconX,
} from '@tabler/icons-react';
import React, { useState } from 'react';

interface ResearcherResearchModalProps {
  researcher: ResearcherRegistry;
}

const MetricTile = ({
  icon: Icon,
  color,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number | string }>;
  color: string;
  label: string;
  value?: string | null;
}) => (
  <Paper p="xs" bg="gray.0" radius="md">
    <Group gap="xs" wrap="nowrap" align="flex-start">
      <ThemeIcon variant="light" color={color} size="sm" radius="sm">
        <Icon size={14} />
      </ThemeIcon>
      <Box style={{ overflow: 'hidden', minWidth: 0 }}>
        <Text
          fz="xs"
          c="dimmed"
          fw={600}
          tt="uppercase"
          style={{ letterSpacing: '0.4px' }}
          truncate
        >
          {label}
        </Text>
        <Text fz="xs" fw={600} c="gray.9" truncate>
          {value || '\u2014'}
        </Text>
      </Box>
    </Group>
  </Paper>
);

const TagGroup = ({
  label,
  color,
  items,
}: {
  label: string;
  color: string;
  items: string[];
}) =>
  items?.length ? (
    <Stack gap={rem(6)}>
      <Text
        fz="xs"
        fw={600}
        c="dimmed"
        tt="uppercase"
        style={{ letterSpacing: '0.4px' }}
      >
        {label}
      </Text>
      <Group gap={rem(5)} wrap="wrap">
        {items.map((item, index) => (
          <Badge
            key={index}
            size="sm"
            variant="light"
            color={color}
            tt="none"
            fw={500}
          >
            {item}
          </Badge>
        ))}
      </Group>
    </Stack>
  ) : null;

const ResearchDetailView = ({
  research,
  onBack,
}: {
  research: ResearchInvolvementItem;
  onBack: () => void;
}) => {
  const title = research.scientific_title || research.public_title;

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center" wrap="wrap">
        <Button
          leftSection={<IconArrowLeft size={16} />}
          variant="subtle"
          color="gray"
          size="xs"
          onClick={onBack}
        >
          Back to research list
        </Button>
        <StatusBadge
          status={research.protocol_status_label || research.status}
        />
      </Group>

      <Stack gap={rem(8)}>
        <Group gap={rem(6)} align="center" wrap="wrap">
          {research.protocol_num && (
            <Badge variant="light" color="blue" size="md" radius="sm" fw={700}>
              {research.protocol_num}
            </Badge>
          )}
          <Group gap={rem(6)} align="center">
            <Text
              fz="xs"
              fw={700}
              c="dimmed"
              tt="uppercase"
              style={{ letterSpacing: '0.4px' }}
            >
              Study Type:
            </Text>
            <Badge
              variant="outline"
              color="indigo"
              size="md"
              radius="sm"
              tt="capitalize"
              fw={600}
            >
              {research.protocol_type || '\u2014'}
            </Badge>
          </Group>
        </Group>

        <Title size="body_xl" fw={700} c="gray.9" style={{ lineHeight: 1.35 }}>
          {title || '\u2014'}
        </Title>
        {research.public_title &&
          research.public_title !== research.scientific_title && (
            <Text fz="sm" c="dimmed">
              Public Title: {research.public_title}
            </Text>
          )}
      </Stack>

      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm">
        <MetricTile
          icon={IconMicroscope}
          color="blue"
          label="Study Type"
          value={research.protocol_type}
        />
        <MetricTile
          icon={IconUserCheck}
          color="orange"
          label="Recruitment"
          value={research.recruitment_status}
        />
        <MetricTile
          icon={IconMap}
          color="teal"
          label="Geographic Area"
          value={research.geographic_area}
        />
        <MetricTile
          icon={IconCalendarEvent}
          color="violet"
          label="Research Date"
          value={research.research_date}
        />
      </SimpleGrid>

      <DetailCard>
        <Stack gap={rem(2)}>
          <SubSectionTitle>Protocol At a Glance</SubSectionTitle>
          <InfoBlockRow label="IRC" value={research.irc} />
          <InfoBlockRow
            label="Implementing Institute"
            value={research.implementing_institute}
          />
          <InfoBlockRow
            label="Research Registry Number"
            value={research.research_registry_number}
          />
        </Stack>
      </DetailCard>

      <DetailCard>
        <Stack gap="sm">
          <SubSectionTitle>Health Conditions &amp; Tags</SubSectionTitle>
          <TagGroup
            label="Keywords"
            color="blue"
            items={research.keywords || []}
          />
          <TagGroup
            label="Health Conditions"
            color="violet"
            items={research.health_conditions || []}
          />
          <TagGroup
            label="Research Domain"
            color="teal"
            items={research.research_domain || []}
          />
          <TagGroup
            label="Research Area"
            color="indigo"
            items={research.research_area || []}
          />
        </Stack>
      </DetailCard>
    </Stack>
  );
};

const ResearchListView = ({
  researcher,
  onSelect,
}: {
  researcher: ResearcherRegistry;
  onSelect: (research: ResearchInvolvementItem) => void;
}) => {
  const researchList = researcher.research_involvement || [];

  return (
    <Stack gap="md">
      <DetailCard bg="gray.0" p="md">
        <Group justify="space-between" align="center" wrap="wrap" gap="sm">
          <Group gap="xs" wrap="nowrap" align="start" miw={0}>
            <Avatar
              color="blue"
              radius="xl"
              size="md"
              variant="light"
              name={researcher.fullname || 'Unnamed Researcher'}
            />
            <Stack gap={2} miw={0}>
              <Text fz="body_l" fw={600} c="gray.9" lineClamp={1}>
                {researcher.fullname || 'Unnamed Researcher'}
              </Text>
              {researcher.email && (
                <Text fz="caption_l" c="dimmed" truncate>
                  {researcher.email}
                </Text>
              )}
              {researcher.institutions?.length ? (
                <Group gap={rem(6)} wrap="wrap" mt={rem(4)}>
                  {researcher.institutions.map((inst, idx) => (
                    <Badge
                      key={inst.institution_id || idx}
                      size="sm"
                      variant="light"
                      color="blue"
                      tt="none"
                      fw={500}
                      leftSection={<IconBuildingBank size={12} />}
                    >
                      {formatInstitutionName(
                        inst.institution_name,
                        inst.institution_city,
                      )}
                    </Badge>
                  ))}
                </Group>
              ) : null}
            </Stack>
          </Group>

          <Group gap={rem(6)} align="start" justify="start" wrap="nowrap">
            <ThemeIcon variant="light" color="blue" size="md" radius="md">
              <IconMicroscope size={16} />
            </ThemeIcon>
            <Stack gap={0} align="flex-start">
              <Text
                fz="xs"
                fw={600}
                c="dimmed"
                tt="uppercase"
                style={{ letterSpacing: '0.4px' }}
              >
                Involved Research
              </Text>
              <Text fw={700} fz="body_m" c="gray.9" ta="right">
                {researchList.length}
              </Text>
            </Stack>
          </Group>
        </Group>
      </DetailCard>

      {researchList.length === 0 ? (
        <Stack gap={rem(4)} align="center" py="lg">
          <ThemeIcon variant="light" color="gray" size="xl" radius="md">
            <IconInboxOff size={24} />
          </ThemeIcon>
          <Text fz="body_s" fw={500} c="gray.8">
            No approved research found
          </Text>
          <Text fz="caption_l" c="dimmed">
            This researcher is not currently linked to any approved research.
          </Text>
        </Stack>
      ) : (
        <Stack gap={rem(8)}>
          <SectionHeader
            icon={<IconMicroscope size={20} />}
            title={`Involved Research (${researchList.length})`}
            description="Approved research this researcher is involved in. Click to view details."
          />
          {researchList.map((research) => (
            <Paper
              key={research.id}
              withBorder
              radius="md"
              p="sm"
              onClick={() => onSelect(research)}
              className="group cursor-pointer transition-all hover:border-[var(--mantine-color-blue-5)] hover:shadow-sm"
            >
              <Group
                justify="space-between"
                align="flex-start"
                wrap="nowrap"
                gap="sm"
              >
                <Stack gap={rem(8)} style={{ flex: 1 }} miw={0}>
                  <Group
                    justify="space-between"
                    align="flex-start"
                    wrap="nowrap"
                    gap="sm"
                  >
                    <Text
                      fz="sm"
                      fw={600}
                      c="gray.9"
                      lh={1.4}
                      lineClamp={2}
                      style={{ flex: 1 }}
                    >
                      {research.scientific_title ||
                        research.public_title ||
                        '\u2014'}
                    </Text>
                    <StatusBadge
                      status={research.protocol_status_label || research.status}
                    />
                  </Group>
                  <Group gap={rem(6)} wrap="wrap">
                    {research.protocol_num && (
                      <Badge
                        variant="outline"
                        color="indigo"
                        size="sm"
                        radius="sm"
                        tt="none"
                        fw={600}
                      >
                        {research.protocol_num}
                      </Badge>
                    )}
                    {research.protocol_type && (
                      <Badge
                        variant="light"
                        color="blue"
                        size="sm"
                        radius="sm"
                        tt="none"
                        fw={500}
                      >
                        {research.protocol_type}
                      </Badge>
                    )}
                    {research.research_date && (
                      <Text
                        fz="caption_m"
                        c="dimmed"
                        style={{ display: 'inline-flex', alignItems: 'center' }}
                      >
                        {research.research_date}
                      </Text>
                    )}
                  </Group>
                </Stack>
                <ThemeIcon
                  variant="light"
                  color="gray"
                  size="lg"
                  radius="md"
                  ml="sm"
                  className="transition-transform group-hover:translate-x-0.5"
                >
                  <IconChevronRight size={18} />
                </ThemeIcon>
              </Group>
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  );
};

export default function ResearcherResearchModal({
  researcher,
}: ResearcherResearchModalProps) {
  const [selectedResearch, setSelectedResearch] =
    useState<ResearchInvolvementItem | null>(null);

  return (
    <>
      <Group justify="space-between" pb={rem(12)}>
        <Group gap={rem(8)} align="center">
          <ThemeIcon variant="light" color="blue" size="md" radius="md">
            {selectedResearch ? (
              <IconMicroscope size={16} />
            ) : (
              <IconUserSearch size={16} />
            )}
          </ThemeIcon>
          <Title order={6} fw={600}>
            {selectedResearch ? 'Research Details' : 'Researcher Details'}
          </Title>
        </Group>
        <ActionIcon
          variant="outline"
          classNames={{ root: 'border-[var(--mantine-color-gray-4)]' }}
          c="gray.6"
          onClick={() => modals.closeAll()}
          bg="gray.0"
          radius="md"
          style={{
            border: 'none',
          }}
        >
          <IconX size={16} stroke={2} />
        </ActionIcon>
      </Group>

      <ScrollAreaAutosize mah="75dvh" scrollbars="y" offsetScrollbars>
        {selectedResearch ? (
          <ResearchDetailView
            research={selectedResearch}
            onBack={() => setSelectedResearch(null)}
          />
        ) : (
          <ResearchListView
            researcher={researcher}
            onSelect={setSelectedResearch}
          />
        )}
      </ScrollAreaAutosize>
    </>
  );
}
