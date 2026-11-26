import { IProtocolListItem } from '@/interface/protocol.interface';
import ExpandableText from '@components/ExpandableText/expandableText';
import { Badge, Box, Group, Text } from '@mantine/core';
import { createColumnHelper } from '@tanstack/react-table';
import { useState } from 'react';

const columnHelper = createColumnHelper<IProtocolListItem>();

export default function researchRegistryColumns({
  onNavigateToDetail,
}: {
  onNavigateToDetail: (id: string) => void;
}) {
  return [
    columnHelper.accessor('irc', {
      header: 'IRC',
      cell: ({ row }) => (
        <ExpandableText
          text={row.original.irc || '-'}
          characterLimit={30}
          width={160}
        />
      ),
    }),
    columnHelper.accessor('scientific_title', {
      header: 'Scientific Title',
      cell: ({ row }) => (
        <Box
          onClick={() => onNavigateToDetail(row.original.id as string)}
          style={{ cursor: 'pointer' }}
        >
          <ExpandableText
            text={row.original.scientific_title || '-'}
            characterLimit={55}
            width={240}
            textProps={{ c: 'blue.6' }}
          />
        </Box>
      ),
    }),
    columnHelper.accessor('protocol_status_label', {
      header: 'Status',
      cell: ({ row }) => {
        const label = row.original.protocol_status_label ?? '';
        const normalized = label.toLowerCase();
        let color = 'gray';
        if (normalized === 'completed') color = 'green';
        else if (normalized === 'ongoing') color = 'blue';

        return (
          <Badge size="sm" tt="none" variant="light" color={color}>
            {label || '-'}
          </Badge>
        );
      },
    }),
    columnHelper.accessor('health_conditions', {
      header: 'Health Condition Studies',
      // Named so it reads as a component: flexRender renders it as one
      cell: function HealthConditionsCell({ row }) {
        const conditions: string[] = row.original.health_conditions ?? [];
        const [expanded, setExpanded] = useState(false);
        const maxVisible = 3;
        const visibleItems = expanded
          ? conditions
          : conditions.slice(0, maxVisible);
        const remainingCount = conditions.length - visibleItems.length;

        return (
          <Group gap={4} maw={400} wrap="wrap">
            {conditions.length > 0 ? (
              visibleItems.map((condition, index) => (
                <Badge key={index} size="sm" variant="light" tt="none">
                  {condition}
                </Badge>
              ))
            ) : (
              <Text c="dimmed">-</Text>
            )}
            {remainingCount > 0 && !expanded && (
              <Badge
                size="sm"
                variant="light"
                tt="none"
                c="blue"
                bg="blue.1"
                style={{ cursor: 'pointer' }}
                onClick={() => setExpanded(true)}
              >
                +{remainingCount} more
              </Badge>
            )}
            {expanded && conditions.length > maxVisible && (
              <Badge
                size="sm"
                variant="light"
                tt="none"
                c="blue"
                bg="blue.1"
                style={{ cursor: 'pointer' }}
                onClick={() => setExpanded(false)}
              >
                Show less
              </Badge>
            )}
          </Group>
        );
      },
    }),
    columnHelper.accessor('recruitment_status', {
      header: 'Recruitment Status',
      cell: ({ row }) => (
        <ExpandableText
          text={row.original.recruitment_status || '-'}
          characterLimit={45}
          width={250}
        />
      ),
    }),
    columnHelper.accessor('geographic_area', {
      header: 'Geographic Area',
      cell: ({ row }) => (
        <ExpandableText
          text={row.original.geographic_area || '-'}
          characterLimit={40}
          width={180}
        />
      ),
    }),
    columnHelper.accessor('implementing_institute', {
      header: 'Implementing Institute',
      cell: ({ row }) => (
        <ExpandableText
          text={row.original?.implementing_institute || '-'}
          characterLimit={40}
          width={200}
        />
      ),
    }),
    columnHelper.accessor('protocol_type', {
      header: 'Protocol Type',
      cell: ({ row }) => (
        <Text fz="caption_l">{row.original.protocol_type}</Text>
      ),
    }),
    columnHelper.accessor('research_date', {
      header: 'Research Date',
      cell: ({ row }) => {
        const dateStr = row.original.research_date;
        if (!dateStr) return <Text fz="caption_l">-</Text>;
        const parts = dateStr.split(' to ');
        const formatted =
          parts.length === 2 ? `${parts[0]}-${parts[1]}` : dateStr;
        return (
          <ExpandableText text={formatted} characterLimit={20} width={180} />
        );
      },
    }),
  ];
}
