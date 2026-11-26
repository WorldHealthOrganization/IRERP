import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import useFetch from '@hooks/useFetch';
import {
  Badge,
  Box,
  Checkbox,
  Divider,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import {
  IconExternalLink,
  IconFileDescription,
  IconInfoCircle,
} from '@tabler/icons-react';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import ExpeditedReportFile from '../../components/expeditedReportFile';
import {
  IMeetingCandidate,
  IMeetingCandidates,
  MeetingFormValues,
} from '../../meeting.interface';

interface ISelectMeetingCandidates {
  form: UseFormReturnType<MeetingFormValues>;
  id: ID;
}

function CandidateRow({ item }: { item: IMeetingCandidate }) {
  return (
    <Group px="sm" py="xs" gap="sm" align="stretch" wrap="nowrap">
      <Checkbox
        value={String(item.id)}
        style={{ alignSelf: 'center', flexShrink: 0 }}
      />
      <Divider orientation="vertical" />
      <Box style={{ flexShrink: 0, minWidth: 0 }} pr="sm">
        <Text
          fz="caption_l"
          c="dimmed"
          fw={500}
          tt="uppercase"
          style={{ letterSpacing: '0.04em' }}
          mb={rem(3)}
        >
          Protocol ID
        </Text>
        <Link
          to={getProtocolViewRoute({
            id: String(item.id),
            status: item.status,
            step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
          })}
          style={{ textDecoration: 'none' }}
        >
          <Group gap={rem(4)} align="center">
            <Badge
              variant="light"
              color="blue"
              size="sm"
              radius="sm"
              tt="none"
              fw={600}
            >
              {item.protocol_num}
            </Badge>
            <IconExternalLink
              size={12}
              style={{ color: 'var(--mantine-color-blue-5)' }}
            />
          </Group>
        </Link>
      </Box>
      <Divider orientation="vertical" />
      <Box style={{ flex: 1, minWidth: 0 }} pl="sm">
        <Text
          fz="caption_l"
          c="dimmed"
          fw={500}
          tt="uppercase"
          style={{ letterSpacing: '0.04em' }}
          mb={rem(3)}
        >
          Public Title
        </Text>
        <Text
          fz="caption_l"
          fw={500}
          c="dark.7"
          lineClamp={1}
          title={item.public_title}
        >
          {item.public_title || '—'}
        </Text>
        {item.reason && (
          <Text fz="caption_m" c="dimmed" mt={rem(2)} data-testid="reason">
            Reason: {item.reason}
            {item.marked_by ? ` · marked by ${item.marked_by}` : ''}
            {item.marked_on
              ? ` on ${dayjs(item.marked_on).format(import.meta.env.VITE_DATE_FORMAT)}`
              : ''}
          </Text>
        )}
      </Box>
    </Group>
  );
}

/**
 * Board meeting scheduling: the marked protocols grouped by category, each with the reason
 * it was marked, followed by the expedited approvals shown for information only.
 */
export default function SelectMeetingCandidates({
  form,
  id,
}: ISelectMeetingCandidates) {
  const candidates = useFetch<'get', IResponse<IMeetingCandidates>>(
    `/protocols/meetings/candidates`,
    'get',
    { enabled: !!id },
    `irc=${id}`,
  );
  const data = candidates?.data?.data;
  const groups = (data?.groups ?? []).filter((g) => g.protocols.length > 0);
  const hasProtocols = groups.length > 0;
  const selected = form.getValues()?.protocols ?? [];

  return (
    <>
      <Group gap="xs">
        <Text fz="body_s" fw={500}>
          Select protocols for review
        </Text>
        <Badge bg="gray.1" c="gray.7" radius="xs">
          {selected.length} selected
        </Badge>
      </Group>

      {hasProtocols ? (
        <Checkbox.Group {...form.getInputProps('protocols')}>
          <Stack gap="md">
            {groups.map((group) => {
              const ids = group.protocols.map((p) => String(p.id));
              const allSelected = ids.every((x) => selected.includes(x));
              return (
                <Stack
                  gap="xs"
                  key={group.category}
                  data-testid={group.category}
                >
                  <Group justify="space-between">
                    <Group gap="xs">
                      <Text fz="caption_l" fw={600}>
                        {group.label}
                      </Text>
                      <Badge bg="gray.1" c="gray.7" radius="xs">
                        {group.protocols.length}
                      </Badge>
                    </Group>
                    <Checkbox
                      size="xs"
                      label="Select all"
                      checked={allSelected}
                      indeterminate={
                        !allSelected && ids.some((x) => selected.includes(x))
                      }
                      onChange={() =>
                        form.setFieldValue(
                          'protocols',
                          allSelected
                            ? selected.filter((x) => !ids.includes(String(x)))
                            : Array.from(new Set([...selected, ...ids])),
                        )
                      }
                    />
                  </Group>
                  <Paper
                    bg="gray.0"
                    radius="lg"
                    p={0}
                    style={{
                      overflow: 'hidden',
                      border: '1px solid var(--mantine-color-gray-2)',
                    }}
                  >
                    {group.protocols.map((item, index) => (
                      <Box key={item.id}>
                        <CandidateRow item={item} />
                        {index < group.protocols.length - 1 && (
                          <Divider color="gray.2" />
                        )}
                      </Box>
                    ))}
                  </Paper>
                </Stack>
              );
            })}
          </Stack>
        </Checkbox.Group>
      ) : (
        <Paper
          bg="gray.0"
          radius="lg"
          p={0}
          style={{ border: '1px solid var(--mantine-color-gray-2)' }}
        >
          <Group justify="center" py="xl" gap="xs">
            <ThemeIcon size={32} radius="xl" variant="light" color="gray">
              <IconFileDescription size={16} />
            </ThemeIcon>
            <Text fz="caption_l" c="dimmed">
              No protocols available for review
            </Text>
          </Group>
        </Paper>
      )}
      {!hasProtocols && !!form.errors.protocols && (
        <Group justify="flex-start" gap="xs">
          <IconInfoCircle size={16} color="var(--mantine-color-red-5)" />
          <Text c="red" size="caption_m">
            {form.errors.protocols}
          </Text>
        </Group>
      )}

      {data && (
        <ExpeditedReportFile
          url={`protocols/meetings/expedited-report/?irc=${id}`}
          count={data.expedited_approved.protocols.length}
          since={data.expedited_approved.since}
        />
      )}
    </>
  );
}
