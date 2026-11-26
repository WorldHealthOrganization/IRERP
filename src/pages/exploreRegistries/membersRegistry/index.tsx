import { MembersRegistry as IMembersRegistry } from '@/validations/irc.validation';
import ExpandableText from '@components/ExpandableText/expandableText';
import RegistryExportButton from '@components/ExportButton';
import List from '@components/List';
import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import { SearchInput } from '@components/SearchInput';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFilter from '@hooks/useFilter';
import useTranslation from '@hooks/useTranslation';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import {
  Avatar,
  Badge,
  Button,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { IconFilter, IconFilterOff, IconUserCheck } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ExpandableBadges from '../component/ExpandableBadge';
import NoData from './components/nodata';

const colHelper = createColumnHelper<IMembersRegistry>();
const MembersRegistry = () => {
  const { t } = useTranslation();
  const theme = useMantineTheme();
  const { settings } = usePlatformSettings();

  const { filters, setFilters, resetFilters } = useFilter({
    defaultQuery: { query: '', role: '' },
  });
  const [searchParams] = useSearchParams();
  const activeSearchParams = searchParams.toString();

  const hasActiveFilters = Boolean(filters.query || filters.role);

  const columns = [
    colHelper.accessor('membername', {
      id: 'name',
      header: 'Member Name',
      cell: ({ row }) => {
        const memberName = row.original.membername || 'Unnamed Member';
        return (
          <Group gap="xs" wrap="nowrap" align="center">
            <Avatar
              color="blue"
              radius="xl"
              size="sm"
              variant="light"
              name={memberName}
            />
            <ExpandableText
              text={memberName}
              characterLimit={28}
              width={180}
              textProps={{ c: 'gray.8', fw: 500 }}
            />
          </Group>
        );
      },
      enableSorting: true,
    }),
    colHelper.accessor('current_member', {
      header: 'Status',
      cell: ({ row }) => {
        const isCurrent = row.original.current_member;
        return (
          <Badge
            color={isCurrent ? 'green.9' : 'gray.9'}
            bg={isCurrent ? 'green.0' : 'gray.0'}
            variant="light"
            size="sm"
            radius="xl"
            tt="none"
          >
            {isCurrent ? 'Current' : 'Past'}
          </Badge>
        );
      },
      enableSorting: true,
    }),
    colHelper.accessor('affiliated_irc', {
      id: 'irc',
      header: settings?.erc_name
        ? t('memberRegistry.header', {
            IRC: settings?.erc_name,
          })
        : t('memberRegistry.header', { IRC: 'IRC' }),
      enableSorting: true,
      cell: ({ row }) => {
        const ircName = row.original.affiliated_irc || '-';
        return (
          <ExpandableText
            text={ircName}
            characterLimit={28}
            width={180}
            textProps={{ c: 'gray.7', fw: 400 }}
          />
        );
      },
    }),
    colHelper.accessor('irc_memberships', {
      header: 'Associated IRCs',
      enableSorting: false,
      // Named so it reads as a component: flexRender renders it as one
      cell: function AssociatedIrcsCell({ row }) {
        const memberships = row.original.irc_memberships || [];
        const [expanded, setExpanded] = useState(false);

        if (memberships.length === 0) {
          return (
            <Text c="dimmed" size="sm">
              -
            </Text>
          );
        }

        const visibleMemberships = expanded
          ? memberships
          : memberships.slice(0, 2);
        const hiddenCount = memberships.length - 2;

        return (
          <Stack gap={rem(2)} maw={rem(200)}>
            {visibleMemberships.map((m, i) => (
              <Group key={i} gap={rem(6)} wrap="nowrap">
                <Text c="gray.7" fw={400} size="sm" component="span">
                  •
                </Text>
                <Text
                  c="gray.7"
                  fw={400}
                  size="sm"
                  truncate="end"
                  maw={rem(170)}
                >
                  {m.irc}
                </Text>
              </Group>
            ))}
            {hiddenCount > 0 && (
              <Text
                fz="xs"
                fw={500}
                c="blue.6"
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded((prev) => !prev);
                }}
              >
                {expanded
                  ? 'Show less'
                  : `+${hiddenCount} more IRC${hiddenCount > 1 ? 's' : ''}`}
              </Text>
            )}
          </Stack>
        );
      },
    }),
    colHelper.accessor('roles_held', {
      header: 'Role(s) Held',
      cell: ({ row }) => {
        const rolesHeld = row.original.roles_held;
        if (!rolesHeld) {
          return (
            <Text c="dimmed" size="sm">
              -
            </Text>
          );
        }

        const roleColorMap: Record<string, string> = {
          admin: 'orange',
          secretary: 'blue',
          chairman: 'violet',
          member: 'green',
        };

        const roles = rolesHeld.split(',').map((r) => r.trim());

        return (
          <Group gap={rem(4)} wrap="wrap">
            {roles.map((role, i) => {
              const normalized = role.toLowerCase();
              const color = roleColorMap[normalized] || 'gray';
              return (
                <Badge
                  key={i}
                  color={color}
                  variant="light"
                  size="sm"
                  radius="xl"
                  tt="none"
                >
                  {getRoleDisplayLabel(role)}
                </Badge>
              );
            })}
          </Group>
        );
      },
      enableSorting: true,
    }),
    colHelper.accessor('duration_of_membership', {
      header: 'Duration of Membership',
      cell: ({ row }) => {
        const duration = row.original.duration_of_membership || '-';
        return (
          <ExpandableText
            text={duration}
            characterLimit={18}
            width={140}
            textProps={{ c: 'dimmed', fw: 400 }}
          />
        );
      },
      enableSorting: true,
    }),
    colHelper.accessor('technical_expertise', {
      header: 'Expertise',
      enableSorting: true,
      cell: ({ row }) => {
        const expertiseList = (row.original.technical_expertise || []).map(
          (expertise, i) => {
            return {
              id: i,
              name: expertise,
            };
          },
        );

        if (expertiseList.length === 0) {
          return (
            <Text c="dimmed" size="sm">
              -
            </Text>
          );
        }

        return (
          <ExpandableBadges
            items={expertiseList}
            maxVisible={2}
            maxWidth={rem(240)}
          />
        );
      },
    }),
  ];

  return (
    <>
      <List<IMembersRegistry>
        containerProps={{
          p: rem(24),
        }}
        url="/irc/members/public/"
        title={
          <Group gap="xs" align="center">
            <ThemeIcon variant="light" color="blue" size="lg" radius="md">
              <IconUserCheck size={20} />
            </ThemeIcon>
            <Stack gap={0}>
              <Title order={5} c="black">
                <Translation
                  tkey="exploreRegistry.memberRegistry.title"
                  options={{
                    IRC: settings?.erc_name,
                  }}
                />
              </Title>
              <Text size="xs" c="dimmed">
                Browse committee members, roles, membership status, and
                technical expertise
              </Text>
            </Stack>
          </Group>
        }
        noData={
          <NoData
            onResetFilters={hasActiveFilters ? resetFilters : undefined}
          />
        }
        data-testid="members-registry-table"
        columns={columns}
        queryOptions={{ noAuth: true }}
        listHeader={
          <Group
            justify="space-between"
            align="center"
            mb="md"
            gap={rem(10)}
            wrap="wrap"
          >
            <SearchInput
              value={filters.query || ''}
              onChange={(value) => setFilters({ query: value })}
              placeholder="Search members by name..."
              styles={{
                input: {
                  height: rem(42),
                },
              }}
            />
            <Group gap={rem(9)} wrap="wrap">
              <MultiSelectWithCheckbox
                checkboxProps={{
                  color: 'blue.5',
                }}
                c={theme.colors?.red?.[5]}
                leftSection={<IconFilter size={14} />}
                size="sm"
                data={[
                  { value: 'member', label: 'Member' },
                  { value: 'admin', label: 'Admin' },
                  { value: 'secretary', label: 'Secretary' },
                  { value: 'chairman', label: 'Chairperson' },
                ]}
                value={filters.role ? filters.role.split(',') : []}
                onChange={(value) => {
                  setFilters({ role: value.join(',') });
                }}
                placeholder="Role"
                classNames={{
                  inputField: 'w-9',
                }}
                clearable
              />

              <RegistryExportButton
                exportUrl="/irc/members/public/export"
                searchParams={activeSearchParams}
                filename={`member-registry-${new Date().toISOString().split('T')[0]}`}
              />
              {hasActiveFilters && (
                <Button
                  variant="subtle"
                  color="gray"
                  size="sm"
                  leftSection={<IconFilterOff size={14} />}
                  onClick={resetFilters}
                >
                  Reset
                </Button>
              )}
            </Group>
          </Group>
        }
      />
    </>
  );
};

export default MembersRegistry;
