import { TAuditlog } from '@/validations/auditlog.validation';
import Table from '@components/Table';
import {
  ActionIcon,
  Badge,
  Box,
  Divider,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

type auditLogProps = {
  auditLog: TAuditlog;
};

const AuditLogModal = ({ auditLog }: auditLogProps) => {
  const oldValues = auditLog?.old_values as unknown as Record<string, string>;
  const newValues = auditLog?.new_values as unknown as Record<string, string>;
  const values = Object.keys(auditLog?.updated_fields || {}).map((key) => ({
    field: key,
    oldValue: oldValues[key],
    newValue: newValues[key],
  }));

  const ircID = auditLog.object_id;

  // const ircDetail = useFetch<'get', IResponse<IRC>>(`irc/${ircID}`, 'get');

  const navigate = useNavigate();

  const colHelper = createColumnHelper<{
    field: string;
    oldValue: string;
    newValue: string;
  }>();
  const columns = [
    colHelper.accessor('field', {
      id: 'field',
      header: 'Field',
      cell: ({ row }) => {
        return (
          <Tooltip
            className="capitalize"
            label={row.original.field.replace(/_/g, ' ')}
          >
            <Badge
              variant="light"
              c={'dimmed'}
              fz={'caption_m'}
              fw={500}
              size="lg"
              radius={'md'}
              className="capitalize"
            >
              {row.original.field.replace(/_/g, ' ')}
            </Badge>
          </Tooltip>
        );
      },
    }),
    colHelper.accessor('oldValue', {
      id: 'oldValue',
      header: 'Previous',
      cell: ({ row }) => {
        return (
          <Box
            style={{
              width: '15rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textAlign: 'start',
            }}
          >
            <Text
              fz={'caption_l'}
              fw={400}
              c={'dimmed'}
              dangerouslySetInnerHTML={{ __html: row.original.oldValue }}
            />
          </Box>
        );
      },
    }),

    colHelper.accessor('newValue', {
      id: 'newValue',
      header: 'Updated',
      cell: ({ row }) => {
        return (
          <Box
            style={{
              width: '15rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textAlign: 'start',
            }}
          >
            <Text
              fz="caption_l"
              fw={400}
              c="dimmed"
              dangerouslySetInnerHTML={{ __html: row.original.newValue }}
            />
          </Box>
        );
      },
    }),
  ];
  return (
    <>
      <Stack gap={rem(16)}>
        <Flex justify={'space-between'}>
          <Text c={'dimmed'} fz={'body_s'} fw={400}>
            Changed by {auditLog?.fullname}. {'•'}{' '}
            {dayjs(auditLog?.created_at).format('MMM D, YYYY, hh:mm A')}
          </Text>

          <ActionIcon
            variant="light"
            size={'xs'}
            radius={'lg'}
            top={'-8px'}
            onClick={() => modals.close('auditlog')}
          >
            <IconX color="gray" />
          </ActionIcon>
        </Flex>
        <Divider />
        <Flex justify={'space-between'} align={'flex-start'}>
          <Stack gap={rem(8)}>
            <Text fz={'caption_l'} fw={500}>
              Changes made on:
            </Text>
            {auditLog.model_name === 'IRC' ? (
              <Text
                c={'dimmed'}
                onClick={() => {
                  modals.closeAll();
                  navigate(`auth/irc/${ircID}/summary`);
                }}
                className="cursor-pointer hover:underline"
              >
                {auditLog?.target}
              </Text>
            ) : (
              <Text c={'dimmed'}>{auditLog?.target}</Text>
            )}
          </Stack>

          <Group gap={rem(16)}>
            <Stack gap={rem(8)} w={rem(120)}>
              <Text fz={'caption_l'} fw={500}>
                Category:
              </Text>
              <Badge
                variant="outline"
                size="lg"
                c={'dimmed'}
                radius={'md'}
                fz={'caption_l'}
                fw={500}
                color="gray.4"
                className="capitalize"
              >
                {auditLog?.model_name?.replace(/([a-z])([A-Z])/g, '$1 $2')}
              </Badge>
            </Stack>
            <Stack gap={rem(8)} w={rem(120)}>
              <Text fz={'caption_l'} fw={500}>
                Change Type:
              </Text>
              <Badge
                variant="outline"
                c={'dimmed'}
                radius={'md'}
                fz={'caption_l'}
                fw={500}
                size="lg"
                color="gray.4"
                className="capitalize"
              >
                {auditLog?.verb?.replace(/_/g, ' ')}
              </Badge>
            </Stack>
          </Group>
        </Flex>

        <Flex align="center" gap="sm">
          <Text fz="caption_m" fw={500} c="dimmed" w={rem(110)}>
            Changes Made
          </Text>
          <Divider c="dimmed" w="100%" />
        </Flex>
        <Text c={'dimmed'}>{auditLog.log_text}</Text>
      </Stack>
      {values.length > 0 && (
        <Table title="" data={values || []} columns={columns} />
      )}
      {/* <Table title="" data={values || []} columns={columns} /> */}
    </>
  );
};

export default AuditLogModal;
