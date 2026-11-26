import { ResearcherRegistry } from '@/validations/researcher.validation';
import ExpandableText from '@components/ExpandableText/expandableText';
import { Avatar, Badge, Group, rem, Stack, Text } from '@mantine/core';
import { createColumnHelper } from '@tanstack/react-table';
import { prettyJoin } from '@utils/stringUtils';
import ExpandableBadges from '@pages/exploreRegistries/component/ExpandableBadge';

const colHelper = createColumnHelper<ResearcherRegistry>();

export default function researcherColumns({
  onViewResearcher,
}: {
  onViewResearcher: (researcher: ResearcherRegistry) => void;
}) {
  return [
    colHelper.accessor('fullname', {
      header: 'Full Name',
      enableSorting: true,
      cell: ({ row }) => {
        const researcher = row.original;
        const fullName =
          prettyJoin(
            researcher.first_name,
            researcher.middle_name,
            researcher.last_name,
          ) ||
          researcher.fullname ||
          'Unnamed Researcher';

        return (
          <Group
            gap="sm"
            wrap="nowrap"
            align="center"
            onClick={() => onViewResearcher(researcher)}
            style={{ cursor: 'pointer' }}
            data-testid="researcher-name-link"
          >
            <Avatar
              color="blue"
              radius="xl"
              size="md"
              variant="light"
              name={fullName}
            />
            <Stack gap={rem(1)}>
              <ExpandableText
                text={fullName}
                characterLimit={30}
                width={220}
                textProps={{ c: 'blue.6', fw: 500 }}
              />
              {researcher.email && (
                <Text size="xs" c="dimmed">
                  {researcher.email}
                </Text>
              )}
            </Stack>
          </Group>
        );
      },
    }),
    colHelper.accessor('institutions', {
      header: 'Institutions (Affiliations)',
      enableSorting: true,
      cell: ({ row }) => {
        const affiliations = (row.original.institutions || []).map(
          (institution, idx) => ({
            id: institution.institution_id ?? idx,
            name: institution.institution_name,
          }),
        );

        if (affiliations.length === 0) {
          return (
            <Text c="dimmed" size="sm">
              -
            </Text>
          );
        }

        return (
          <ExpandableBadges
            items={affiliations}
            maxVisible={2}
            maxWidth={rem(320)}
          />
        );
      },
    }),
    colHelper.accessor('technical_expertise', {
      header: 'Technical Expertise',
      enableSorting: true,
      cell: ({ row }) => {
        const expertise = (row.original.technical_expertise || []).map(
          (expertiseItem, idx) => ({
            id: expertiseItem.id ?? idx,
            name: expertiseItem.name,
          }),
        );

        if (expertise.length === 0) {
          return (
            <Text c="dimmed" size="sm">
              -
            </Text>
          );
        }

        return (
          <ExpandableBadges
            items={expertise}
            maxVisible={2}
            maxWidth={rem(320)}
          />
        );
      },
    }),
    colHelper.display({
      id: 'research_involvement',
      header: 'Research Involvement',
      cell: ({ row }) => {
        const count = row.original.research_involvement?.length ?? 0;
        return count > 0 ? (
          <Group gap={rem(6)} wrap="nowrap" align="center">
            <Badge size="sm" variant="light" color="blue" radius="sm" tt="none">
              {count}
            </Badge>
            <Text size="xs" c="dimmed">
              protocol(s)
            </Text>
          </Group>
        ) : (
          <Text c="dimmed" size="sm">
            -
          </Text>
        );
      },
    }),
  ];
}
