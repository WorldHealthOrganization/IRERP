import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import { Badge, Box, Group, Paper, Stack, Table, Text } from '@mantine/core';
import { IconExternalLink } from '@tabler/icons-react';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { IExpeditedApprovedProtocol } from '../../meeting.interface';

interface IExpeditedApprovedListProps {
  protocols: IExpeditedApprovedProtocol[];
  // Approvals are counted after this date (the previous meeting). null: there was no earlier
  // completed meeting. Left out: the period is not shown.
  since?: string | null;
}

// Same layout as the Expedited Review Report in the meeting agenda and minutes:
// one table per approval date with S.N, Reg. No., Title, PI and Risk categorization.
function groupByApprovalDate(protocols: IExpeditedApprovedProtocol[]) {
  const groups = new Map<string, IExpeditedApprovedProtocol[]>();
  protocols.forEach((p) => {
    const key = p.approved_on ? dayjs(p.approved_on).format('YYYY-MM-DD') : '';
    groups.set(key, [...(groups.get(key) ?? []), p]);
  });
  return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
}

/**
 * Protocols approved by expedited review since the previous board meeting.
 * They are presented to the board for information, so there is nothing to select.
 */
export default function ExpeditedApprovedList({
  protocols,
  since,
}: IExpeditedApprovedListProps) {
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  return (
    <Stack gap="xs" data-testid="expedited-approved-list">
      <Group gap="xs">
        <Text fz="body_s" fw={500}>
          Expedited Review Report
        </Text>
        <Badge bg="gray.1" c="gray.7" radius="xs">
          {protocols.length}
        </Badge>
      </Group>
      <Text fz="caption_l" c="dimmed">
        Proposals approved through the expedited process
        {since === undefined
          ? '. '
          : since
            ? ` since the last meeting on ${dayjs(since).format(dateFormat)}. `
            : ' since the last completed meeting. '}
        These are listed for information; no decision is needed.
      </Text>
      {protocols.length === 0 ? (
        <Paper bg="gray.0" radius="lg" p="sm">
          <Text fz="caption_l" c="dimmed">
            No protocols were approved by expedited review in this period.
          </Text>
        </Paper>
      ) : (
        groupByApprovalDate(protocols).map(([day, rows]) => (
          <Box key={day || 'no-date'}>
            <Text fz="caption_l" fw={600} mb={4}>
              Date: {day ? dayjs(day).format(dateFormat) : '—'}
            </Text>
            <Paper
              bg="gray.0"
              radius="lg"
              p={0}
              style={{
                overflow: 'hidden',
                border: '1px solid var(--mantine-color-gray-2)',
              }}
            >
              <Table verticalSpacing="xs" fz="caption_l">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>S. N</Table.Th>
                    <Table.Th>Reg. No.</Table.Th>
                    <Table.Th>Title</Table.Th>
                    <Table.Th>PI</Table.Th>
                    <Table.Th>Risk categorization</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {rows.map((item, index) => (
                    <Table.Tr key={item.id}>
                      <Table.Td>{index + 1}</Table.Td>
                      <Table.Td>
                        <Link
                          to={getProtocolViewRoute({
                            id: String(item.id),
                            status: item.status,
                            step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
                          })}
                          style={{ textDecoration: 'none' }}
                        >
                          <Group gap={4} wrap="nowrap">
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
                      </Table.Td>
                      <Table.Td>{item.public_title || '—'}</Table.Td>
                      <Table.Td>
                        {item.pi_names?.length
                          ? item.pi_names.join(', ')
                          : item.pi_name || '—'}
                      </Table.Td>
                      <Table.Td>{item.risk_level || '—'}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Paper>
          </Box>
        ))
      )}
    </Stack>
  );
}
