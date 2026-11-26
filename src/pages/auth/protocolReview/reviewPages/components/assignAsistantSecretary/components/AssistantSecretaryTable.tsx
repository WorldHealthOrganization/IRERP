import { IListReponse } from '@/interface/api.interface';
import {
  IAssistantSecretary,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import Table from '@components/Table';
import useFetch from '@hooks/useFetch';
import { Avatar, Button, Flex, rem, Stack, Text } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconArrowRight } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { formatDate, isValidDate } from '@utils/date.utils';
import { useParams } from 'react-router-dom';
import { handleOpenAssignSecretaryConfirmationModal } from './AssignSecretaryConfirmationModal';
import NoAssistantSecretaryComponent from './NoAssistantSecretaryComponent';

const secretaryColumnHelper = createColumnHelper<IAssistantSecretary>();

const formatDays = (days?: number | string | null) =>
  days ? `${days} ${Number(days) === 1 ? 'day' : 'days'}` : '-';

export default function AssignSecretaryTable() {
  const { id } = useParams<ProtocolReviewParams>();
  const isPhone = useMediaQuery('(max-width: 48em)');
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const assignedIRCId = protocolData?.routing?.assigned_irc;

  const assistantSecretaryQueryData = useFetch<
    'get',
    IListReponse<IAssistantSecretary>
  >(
    `/irc/assistant-members/`,
    'get',
    { enabled: !!assignedIRCId },
    `irc=${assignedIRCId}`,
  );
  const data = assistantSecretaryQueryData?.data?.data?.results || [];

  const columns = [
    secretaryColumnHelper.accessor('fullname', {
      id: 'fullname',
      header: 'Full Name',
      cell: ({ row }) => {
        return (
          <Flex align="center" gap={rem(8)}>
            <Avatar
              src={row.original.image}
              alt={row.original.fullname}
              name={row.original.fullname}
            />
            <Stack gap={0} style={{ minWidth: 0 }}>
              <Text
                fw={500}
                fz="caption_l"
                title={row.original.fullname}
                truncate
                maw={rem(200)}
              >
                {row.original.fullname || '-'}
              </Text>
              <Text
                fw={400}
                fz="caption_m"
                c="dimmed"
                truncate
                maw={rem(200)}
                title={row.original.email}
              >
                {row.original.email || '-'}
              </Text>
              {isPhone && (
                <Text fw={400} fz="caption_m" c="dimmed">
                  Pending: {row.original.pending_reviews ?? '-'} · Completed:{' '}
                  {row.original.completed_reviews ?? '-'}
                </Text>
              )}
            </Stack>
          </Flex>
        );
      },
    }),
    secretaryColumnHelper.display({
      id: 'workload',
      header: 'Workload',
      cell: ({ row }) => (
        <Stack gap={2}>
          <Text c="dimmed" fz="caption_m">
            Pending: {row.original.pending_reviews ?? '-'}
          </Text>
          <Text c="dimmed" fz="caption_m">
            Completed: {row.original.completed_reviews ?? '-'}
          </Text>
          <Text c="dimmed" fz="caption_m">
            Avg. time: {formatDays(row.original.average_review_time)}
          </Text>
        </Stack>
      ),
    }),
    secretaryColumnHelper.accessor('last_assigned_date', {
      header: 'Last Assigned',
      id: 'last_assigned_date',
      cell: ({ getValue }) => (
        <Text size="caption_l" c="dimmed" fw={400}>
          {isValidDate(getValue()) ? formatDate(getValue()) : '-'}
        </Text>
      ),
    }),
    secretaryColumnHelper.display({
      id: 'action',
      header: '',
      cell: ({ row }) => (
        <Button
          variant="light"
          size="xs"
          fz="caption_l"
          fw={500}
          rightSection={<IconArrowRight size={16} stroke={2} />}
          onClick={() =>
            handleOpenAssignSecretaryConfirmationModal(row.original)
          }
        >
          Assign
        </Button>
      ),
    }),
  ];

  return (
    <Table
      columns={columns}
      data={data as IAssistantSecretary[]}
      noData={<NoAssistantSecretaryComponent />}
      columnVisibility={{
        state: { workload: !isPhone, last_assigned_date: !isPhone },
      }}
    />
  );
}
