import { IListReponse } from '@/interface/api.interface';
import { IRCMember } from '@/validations/irc.validation';
import ClearFilterButton from '@components/ClearFilterButton';
import List from '@components/List';
import RoleSelector from '@components/Table/roleSelector';
import ProfileAvatar from '@components/profile/viewProfile';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import useIrc from '@hooks/useIrc';
import { useUserQuery } from '@hooks/useUserQuery';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  em,
  Group,
  Menu,
  Paper,
  rem,
  Text,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import MembershipModal from '@pages/auth/ircRegister/ircMembership/membershipModal';
import PeriodSelector from '@pages/auth/ircReview/ircMembership/components/periodSelector';
import {
  IconAlertTriangle,
  IconCalendar,
  IconClock,
  IconDots,
  IconDownload,
  IconFileInvoice,
  IconPlus,
  IconUserMinus,
} from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { hasActiveFilters } from '@utils/activeFilters';
import { isNotEmptyArray } from '@utils/array.utils';
import { getIrcStatus, getRoleDisplayLabel, IRCSTATUS } from '@utils/irc.utils';
import normalizeCamelCase from '@utils/normalizeCamelCase';
import queryGenerator from '@utils/queryGenerator';
import { useRolePermission } from '@utils/rolePermissions';
import spreadOnCondition from '@utils/spreadOnCondition';
import { prettyJoin } from '@utils/stringUtils';
import dayjs from 'dayjs';
import { type CSSProperties, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import defaultAvatar from '../../../../assets/irc-avatar.png';
import { getFollowUpFieldsColor } from '../utils/followUp.utils';
import useFollowUpHook from '../utils/useFollowUpHook';
import MemberFollowupAction from './MemberFollowupAction';
import DeactivateMemberModal from './components/deactivateMemberModal';
import { handleMembershipPageModalOpen } from './components/membershipPageModal';
import NoData from './components/noData';
import styles from './ircMembershipTable.module.css';

const IrcMembershipTable = ({ id }: { id: ID }) => {
  const userData = useUserQuery();
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const colHelper = createColumnHelper<IRCMember>();
  const irc = useIrc({
    ircId: id,
    options: {
      enabled: !!id,
    },
  });
  const ircStatus = getIrcStatus(irc?.data?.data);

  const { checkPermission, isSuperAdmin } = useRolePermission({ ircId: id });

  const { canMarkFollowUp, canUpdateFollowUp, followUpWithField } =
    useFollowUpHook({
      ircId: id,
      isRenewal: irc?.data?.data?.under_renewal,
      options: { enabled: !!irc?.data?.data },
    });

  const handleEdit = (member: IRCMember, filterStatus: string) => {
    modals.open({
      modalId: 'membershipModal',
      centered: true,
      size: 'xl',
      withCloseButton: false,
      children: (
        <MembershipModal
          filterStatus={filterStatus}
          member={member}
          postApproval={true}
          onSuccess={() => ircMembers.refetch()}
        />
      ),
    });
  };

  const handleDeactivateModal = (member: IRCMember) => {
    modals.open({
      modalId: 'membershipDeactivateModal',
      centered: true,
      size: 'xl',
      withCloseButton: false,
      children: (
        <DeactivateMemberModal
          member={member}
          postApproval={false}
          onSuccess={() => ircMembers.refetch()}
        />
      ),
    });
  };

  const [columnVisibility, setColumnVisibility] = useState<
    Record<string, boolean>
  >({
    reason: false,
    appointment_date_start: false,
    appointment_date_end: false,
    pending_review: false,
    review_complete: false,
    average_review_time: false,
  });

  const defaultQuery = {
    status: 'active',
    irc: id,
    role: '',
    sort_by: 'role',
    order: 'asc',
  };
  const { filters, setFilters } = useFilter({ defaultQuery });

  const handleClearFilters = () => {
    setFilters({ role: '' });
  };

  const showClearFilters = hasActiveFilters(filters, defaultQuery, [
    'status',
    'irc',
  ]);

  const ircMembers = useFetch<'get', IListReponse<IRCMember>>(
    `/irc/members`,
    'get',
    { enabled: !!id },
    queryGenerator(filters, { withoutQuestionMark: true }),
  );
  const isOnlyAdmin = useMemo(() => {
    const otherAdmins =
      ircMembers?.data?.data?.results.filter(
        (member) =>
          ['admin', 'secretary_admin'].includes(member?.role) &&
          member?.profile?.id !== userData?.data?.data?.id,
      ) || [];
    return otherAdmins.length === 0;
  }, [ircMembers?.data?.data?.results]);

  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const {
        offset: _o,
        limit: _l,
        pageIndex: _p,
        pageSize: _ps,
        ...exportFilters
      } = filters as Record<string, unknown>;
      const exportUrl = `/irc/members/export/${queryGenerator(exportFilters)}`;
      await downloadAuthFile(exportUrl, 'download');
    } finally {
      setExporting(false);
    }
  };

  const columns = useMemo(
    () => [
      colHelper.display({
        id: 'sn',
        header: 'SN',
        cell: ({ row, table }) => {
          const { pageIndex, pageSize } = table.getState().pagination;

          return pageIndex * pageSize + row.index + 1;
        },
      }),
      colHelper.accessor('profile', {
        id: 'name',
        header: 'Member',
        enableSorting: true,
        sortDescFirst: true,
        cell: ({ row }) => {
          if (!row.original?.profile) return;
          const { image, first_name, gender, middle_name, last_name } =
            row.original.profile;
          const userId = row.original?.profile?.id;
          return (
            <>
              <Tooltip
                label="Incomplete CV"
                disabled={!!row.original?.cv_completeness?.is_complete}
              >
                <Box>
                  <ProfileAvatar
                    userId={userId as ID}
                    name={prettyJoin(
                      first_name,
                      middle_name as string,
                      last_name,
                    )}
                    src={image ?? defaultAvatar}
                    alt={`${first_name} ${last_name}`}
                    mode={'redirect'}
                    detailsSlot={
                      <Group gap={rem(10)} wrap="wrap">
                        <Text size="caption_m" c="dimmed">
                          {normalizeCamelCase(gender)}
                        </Text>
                        {!row.original?.profile?.is_active && (
                          <Badge
                            fw={500}
                            c="orange.9"
                            style={{ border: '1px solid orange.2' }}
                            bg="orange.1"
                            px={rem(6)}
                            py={rem(3)}
                            fz="caption_m"
                            variant="light"
                            tt="none"
                            radius="sm"
                          >
                            Deactivated
                          </Badge>
                        )}
                      </Group>
                    }
                    {...(!row.original?.cv_completeness?.is_complete && {
                      src: '',
                      alt: '',
                      children: <IconAlertTriangle size={20} />,
                      color: 'orange.8',
                    })}
                    radius="xl"
                    size={em(40)}
                  />
                </Box>
              </Tooltip>
            </>
          );
        },
      }),

      ...(spreadOnCondition(filters.status === 'active', [
        colHelper.accessor('profile.technical_expertise', {
          id: 'technical_expertise',
          header: 'Technical Expertise',
          cell: ({ row }) => {
            if (!row.original?.profile) return;
            const { technical_expertise } = row.original.profile;
            const maxVisibleCertificates = 1;

            if (
              !Array.isArray(technical_expertise) ||
              technical_expertise.length === 0
            ) {
              return <Text>-</Text>;
            }

            const visibleCertificates = technical_expertise.slice(
              0,
              maxVisibleCertificates,
            );
            const hiddenCertificatesCount =
              technical_expertise.length - maxVisibleCertificates;

            return (
              <Group gap={rem(4)} preventGrowOverflow={false}>
                {visibleCertificates.map((expertise, index) => (
                  <Badge
                    variant="transparent"
                    bg="gray.1"
                    key={index}
                    fw={400}
                    style={(theme) => ({
                      fontSize: theme.fontSizes.caption_m,
                      textTransform: 'none',
                    })}
                  >
                    {expertise?.name}
                  </Badge>
                ))}
                {hiddenCertificatesCount > 0 && (
                  <Badge
                    variant="transparent"
                    bg="gray.1"
                    fw={400}
                    style={(theme) => ({
                      fontSize: theme.fontSizes.caption_m,
                      textTransform: 'none',
                    })}
                  >
                    +{hiddenCertificatesCount} more
                  </Badge>
                )}
              </Group>
            );
          },
        }),
      ]) as []),
      ...(spreadOnCondition(filters.status === 'active', [
        colHelper.display({
          id: 'field-of-study',
          header: 'Qualification',
          cell: ({
            row: {
              original: {
                profile: { educations },
              },
            },
          }) => {
            const qualifications = isNotEmptyArray(educations)
              ? educations
                  ?.map(
                    (edu) =>
                      `${edu?.degree ?? 'Not Specified'} ` +
                      `${edu?.program_name ? `(${edu?.program_name})` : ''}`,
                  )
                  .join(', ')
              : '-';

            return (
              <Tooltip label={qualifications}>
                <Text fz="caption_l" c="dimmed" truncate="end" maw={200}>
                  {qualifications}
                </Text>
              </Tooltip>
            );
          },
        }),
      ]) as []),
      ...(spreadOnCondition(filters.status === 'active', [
        colHelper.accessor('profile.training_certificates', {
          id: 'trainings',
          header: 'Training',
          cell: ({ row }) => {
            const training_certificates = Array.isArray(
              row.original?.profile?.training_certificates,
            )
              ? row.original?.profile?.training_certificates
                  ?.map((cert: { label?: string }) => cert?.label || '')
                  .join(', ')
              : '-';

            return (
              <Tooltip label={training_certificates}>
                <Text fz="caption_l" c="dimmed" truncate="end" maw={150}>
                  {training_certificates}
                </Text>
              </Tooltip>
            );
          },
        }),
      ]) as []),
      colHelper.accessor('role', {
        id: 'role',
        header: 'Role',
        enableSorting: true,
        sortDescFirst: true,
        cell: ({ row }) => {
          return row.original?.role ? (
            <Button
              variant="default"
              size="compact-sm"
              fz="caption_m"
              fw={500}
              radius={theme.radius.md}
            >
              {getRoleDisplayLabel(row.original?.role)}
            </Button>
          ) : (
            '-'
          );
        },
      }),

      ...(spreadOnCondition(filters.status === 'active', [
        colHelper.accessor('duration_remaining', {
          id: 'tenure_left',
          header: 'Tenure Left',
          enableSorting: true,
          sortDescFirst: true,
          cell: ({ row }) => {
            return (
              <Text fz={'caption_l'} c={'dimmed'} maw={150}>
                {row?.original?.duration_remaining ?? '-'}
              </Text>
            );
          },
        }),
      ]) as []),

      colHelper.display({
        id: 'same_institution_affiliation',
        header: 'Institute Affiliation',
        cell: ({ row }) => {
          return (
            <Text fz="caption_l" c="dimmed" truncate="end" maw={150}>
              {row?.original?.same_institution_affiliation ? 'Yes' : 'No'}
            </Text>
          );
        },
      }),

      ...(spreadOnCondition(filters.status === 'inactive', [
        colHelper.display({
          id: 'reason',
          header: 'Reason',
          cell: ({ row }) => {
            const value = row.original.reason;
            let icon;
            switch (value) {
              case 'Deactivated':
                icon = <IconUserMinus />;
                break;
              case 'Tenure Expired':
                icon = <IconCalendar />;
                break;
              case 'Scheduled':
                icon = <IconClock />;
                break;
              default:
                icon = null;
            }
            return (
              <Button
                variant="default"
                size="compact-sm"
                leftSection={icon}
                fz="caption_m"
                fw={500}
                radius={theme.radius.md}
              >
                {row.original.reason}
              </Button>
            );
          },
        }),
      ]) as []),

      ...(spreadOnCondition(filters.status === 'inactive', [
        colHelper.accessor('appointment_date_start', {
          header: 'Appointment Start Date',
          cell: ({ row }) => {
            return (
              <Text fz={'caption_l'} c={'dimmed'} maw={150}>
                {dayjs(row.original.appointment_date_start).format(
                  'DD/MM/YYYY',
                )}
              </Text>
            );
          },
        }),
        colHelper.accessor('appointment_date_end', {
          header: 'Appoinment End Date',
          cell: ({ row }) => {
            return (
              <Text fz={'caption_l'} c={'dimmed'} maw={150}>
                {dayjs(row.original.appointment_date_end).format('DD/MM/YYYY')}
              </Text>
            );
          },
        }),
      ]) as []),

      colHelper.accessor('appointment_letter.file', {
        id: 'appointment_letter',
        header: 'Appointment Letter',
        cell: ({ row }) => {
          const { appointment_letter } = row.original;
          return appointment_letter ? (
            <Button
              variant="outline"
              size="sm"
              c="black"
              color="gray.3"
              radius={8}
              fz="caption_l"
              fw={500}
              component="a"
              leftSection={<IconFileInvoice size={16} color="blue" />}
              onClick={() =>
                downloadAuthFile(appointment_letter[0]?.file as string)
              }
            >
              Letter
            </Button>
          ) : checkPermission(['admin', 'secretary_admin']) &&
            Boolean(followUpWithField(row?.original?.id as string)) &&
            followUpWithField(row?.original?.id as string)?.status ===
              'pending' ? (
            <Button
              variant="outline"
              size="compact-sm"
              c="black"
              color="gray.3"
              radius={8}
              fz="caption_l"
              fw={500}
              leftSection={<IconPlus size={14} />}
            >
              Upload
            </Button>
          ) : (
            '-'
          );
        },
      }),
      colHelper.accessor('pending_review', {
        id: 'pending_review',
        header: 'Pending Review',
        cell: ({ row }) => row.original.pending_review,
      }),
      colHelper.accessor('review_complete', {
        id: 'review_complete',
        header: 'Review Complete',
        cell: ({ row }) => row.original.review_complete,
      }),
      colHelper.accessor('average_review_time', {
        id: 'average_review_time',
        header: 'Average Review Time',
        cell: ({ row }) =>
          Number(row.original.average_review_time || 0).toFixed(2),
      }),

      ...(spreadOnCondition(
        ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) ||
          irc?.data?.data?.under_renewal ||
          false,
        [
          colHelper.display({
            id: 'actions-1',
            cell: ({ row }) => (
              <MemberFollowupAction
                data={row.original}
                canMarkFollowUp={canMarkFollowUp}
                canUpdateFollowUp={canUpdateFollowUp}
                followUpWithField={followUpWithField}
              />
            ),
          }),
        ],
      ) as []),

      ...(spreadOnCondition(
        !!checkPermission(['admin', 'secretary_admin']) &&
          !!ircStatus?.includes(IRCSTATUS.ACTIVE) &&
          !irc?.data?.data.scheduled_for_deactivation,
        [
          colHelper.display({
            id: 'actions-2',

            // Named so it reads as a component: flexRender renders it as one
            cell: function MemberActionsCell({ row }) {
              const [menuOpened, setMenuOpened] = useState<boolean>(false);
              return (
                <>
                  <Menu
                    width={200}
                    shadow="md"
                    position="bottom-end"
                    offset={4}
                    onOpen={() => setMenuOpened(true)}
                    onClose={() => setMenuOpened(!menuOpened)}
                  >
                    <Menu.Target>
                      <ActionIcon
                        variant={menuOpened ? 'light' : 'default'}
                        size="lg"
                        radius="md"
                        style={{
                          border: menuOpened
                            ? '1px solid transparent'
                            : undefined,
                          borderColor: menuOpened
                            ? theme.colors.blue[5]
                            : undefined,
                          boxShadow: menuOpened
                            ? '0 0 0 4px rgba(34, 139, 230, 0.2)'
                            : undefined,
                          backgroundColor: menuOpened
                            ? 'rgba(34, 139, 230, 0.08)'
                            : undefined,
                        }}
                      >
                        <IconDots size={20} />
                      </ActionIcon>
                    </Menu.Target>

                    <Menu.Dropdown>
                      <Menu.Item
                        onClick={() =>
                          handleEdit(
                            row.original as IRCMember,
                            filters.status as string,
                          )
                        }
                      >
                        Manage Appointments
                      </Menu.Item>
                      {filters.status === 'active' && (
                        <Menu.Item
                          onClick={() => {
                            const isSelf =
                              row.original?.profile?.id ===
                              userData?.data?.data?.id;
                            if (isOnlyAdmin && isSelf) {
                              handleMembershipPageModalOpen();
                            } else {
                              handleDeactivateModal(row.original as IRCMember);
                            }
                          }}
                        >
                          Deactivate Member
                        </Menu.Item>
                      )}
                    </Menu.Dropdown>
                  </Menu>
                </>
              );
            },
          }),
        ],
      ) as []),
    ],
    [
      canMarkFollowUp,
      canUpdateFollowUp,
      checkPermission,
      followUpWithField,
      irc?.data?.data?.irc_status,
      isOnlyAdmin,
      userData?.data?.data?.id,
      filters.status,
    ],
  );
  return (
    <>
      <Paper radius="md" shadow="none" className={styles.membershipTable}>
        <List<IRCMember>
          noData={<NoData />}
          url="/irc/members"
          containerProps={{ px: 0 }}
          columns={columns}
          headerBtns={[
            ...(showClearFilters
              ? [
                  <ClearFilterButton
                    key="clear"
                    size="sm"
                    pos="relative"
                    bottom={-72}
                    onClick={handleClearFilters}
                  />,
                ]
              : []),
            <Button
              key="export"
              size="sm"
              radius="md"
              variant="default"
              pos="relative"
              bottom={-72}
              loading={exporting}
              leftSection={<IconDownload size={16} />}
              onClick={handleExport}
            >
              Export
            </Button>,
          ]}
          roleSelector={
            irc?.data?.data?.irc_status === 'active' && (
              <RoleSelector filters={filters} setFilters={setFilters} />
            )
          }
          periodSelector={
            irc?.data?.data?.irc_status === 'active' && (
              <PeriodSelector filters={filters} setFilters={setFilters} />
            )
          }
          columnSelector={{
            label: 'Manage Columns',
            pick: [
              'designation',
              'technical_expertise',
              'role',
              'same_institution_affiliation',
              'appointment_letter',
              'affiliation',
              'submission_date',
              'trainings',
              'tenure_left',
              'pending_review',
              'review_complete',
              'average_review_time',
            ],
          }}
          columnVisibility={{
            state: columnVisibility,
            // @ts-expect-error ignore
            onColumnVisibilityChange: setColumnVisibility,
          }}
          rowProps={(row: { original: IRCMember }) => {
            const followUp = followUpWithField(row.original.id as string);
            const rowBackground = followUp
              ? getFollowUpFieldsColor(followUp, isSuperAdmin, { theme })?.bg ||
                'var(--mantine-color-body)'
              : row.original?.cv_completeness?.is_complete
                ? 'var(--mantine-color-body)'
                : theme.colors.red[1];
            const style: CSSProperties & {
              '--membership-row-background': string;
            } = {
              '--membership-row-background': rowBackground,
            };

            return {
              bg: rowBackground,
              style,
              className:
                (!!followUp &&
                  checkPermission(['admin', 'secretary_admin']) &&
                  'cursor-pointer') ||
                '',
              onClick() {
                if (
                  row.original?.id &&
                  followUp &&
                  checkPermission(['admin', 'secretary_admin'])
                ) {
                  navigate(
                    `/irc/edit/irc-membership?field=${row.original?.id}&followUpId=${followUp?.id}`,
                  );
                }
              },
            };
          }}
        />
      </Paper>
    </>
  );
};
export default IrcMembershipTable;
