import { TAuditlog } from '@/validations/auditlog.validation';
import List from '@components/List';
import useFilter from '@hooks/useFilter';
import { ActionIcon, Badge, Box, rem, Text, Tooltip } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { handleAuditLogModal } from '../utils/handleAuditLogModal';
import AuditLogFilter from './auditLogFilter';
import AuditLogHeader from './auditLogHeader';
import NoData from './noData';

const AuditLogTable = () => {
  const colHelper = createColumnHelper<TAuditlog>();
  const { filters, setFilters } = useFilter({
    defaultQuery: {
      action: '',
      start_date: '',
      model_name: '',
      query: '',
    },
  });

  const navigate = useNavigate();

  const columns = [
    colHelper.accessor('model_name', {
      id: 'model_name',
      header: 'Category',
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <Badge
            variant="light"
            c={'dimmed'}
            fz={'caption_m'}
            fw={500}
            size="lg"
            radius={'md'}
            className="capitalize"
          >
            {row.original.model_name?.replace(/([a-z])([A-Z])/g, '$1 $2')}
          </Badge>
        );
      },
    }),
    colHelper.accessor('verb', {
      id: 'verb',
      header: 'Action Type',
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <Badge
            variant="light"
            c={'dimmed'}
            fz={'caption_m'}
            fw={500}
            size="lg"
            radius={'md'}
            className="capitalize"
          >
            {row.original.verb?.replace(/_/g, ' ')}
          </Badge>
        );
      },
    }),
    colHelper.accessor('target', {
      id: 'target',
      header: 'Changes made on',
      enableSorting: true,
      cell: ({ row }) => {
        const configType = row.original?.target?.split(' ')[1];
        return (
          <>
            {[
              'IRC',
              'IRC Address',
              'Announcement',
              'App Setting',
              'Profile',
            ].includes(row.original.model_name ?? '') ? (
              <Tooltip label="View detail">
                <Text
                  component="a"
                  fz="caption_l"
                  className="cursor-pointer hover:underline"
                  onClick={() => {
                    switch (row.original.model_name) {
                      case 'IRC':
                        navigate(`/auth/irc/${row.original.object_id}/summary`);
                        break;
                      case 'IRC Address':
                        navigate(`/auth/irc/${row.original.object_id}/summary`);
                        break;
                      case 'Profile':
                        navigate(
                          `/auth/user/profile?id=${row.original.object_id}`,
                        );
                        break;
                      case 'Announcement':
                        navigate(
                          `/auth/news-announcements/${row.original.object_id}/detail-page`,
                        );
                        break;
                      case 'App Setting':
                        switch (configType) {
                          case 'Branding':
                            navigate(`/auth/platform-settings/`);
                            break;
                          case 'General':
                            navigate(`/auth/platform-settings/general-setting`);
                            break;
                          case 'Notification':
                            navigate(
                              `/auth/platform-settings/notification-email`,
                            );
                            break;
                          case 'Irc_Approval':
                            navigate(`/auth/platform-settings/irc-approval`);
                            break;
                          default:
                            break;
                        }
                        break;
                      default:
                        break;
                    }
                  }}
                >
                  {row.original.target?.replace(/^.*:\s*/, '')}
                </Text>
              </Tooltip>
            ) : (
              <Text fz={'caption_l'} fw={500}>
                {row.original.target?.replace(/^.*:\s*/, '')}
              </Text>
            )}
          </>
        );
      },
    }),
    colHelper.accessor('fullname', {
      id: 'fullname',
      header: 'Author',
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <Text
            fz={'caption_l'}
            fw={400}
            c={'dimmed'}
            onClick={() => {
              navigate(
                `/auth/user/profile?id=${row.original.author_profile_id}`,
              );
            }}
            className="cursor-pointer"
          >
            {row.original.fullname}
          </Text>
        );
      },
    }),
    colHelper.accessor('created_at', {
      id: 'created_at',
      header: 'Timestamp',
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <Text fz={'caption_l'} c={'dimmed'}>
            {dayjs(row.original.created_at).format('MMM D, YYYY HH:mm A')}
          </Text>
        );
      },
    }),
    colHelper.display({
      id: 'actions',

      cell: ({ row }) => {
        return (
          <ActionIcon
            variant="outline"
            color="gray.4"
            size={'md'}
            radius={'lg'}
            p={rem(4)}
            onClick={() => handleAuditLogModal(row.original)}
            className="cursor-pointer"
          >
            <IconInfoCircle color="gray" size={rem(14)} />
          </ActionIcon>
        );
      },
    }),
  ];
  return (
    <Box w="100%" style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
      <List
        url="audit-logs"
        title=""
        listHeader={<AuditLogHeader setFilters={setFilters} />}
        headerControls={
          <AuditLogFilter filters={filters} setFilters={setFilters} />
        }
        columns={columns}
        noData={<NoData />}
      />
    </Box>
  );
};

export default AuditLogTable;
