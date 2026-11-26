import {
  POST_APPROVAL_REPORT_TYPES,
  POST_APPROVAL_SAE_REPORT_TYPES,
} from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Card, rem, Stack, Text } from '@mantine/core';
import { MeetingDetailsResponse } from '@pages/auth/meetings/meeting.interface';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useParams } from 'react-router-dom';
import NoPostApprovalData from '../../components/NoPostApprovalData';
import PostApprovalTitleComponent from '../../components/TitleComponent';
import { PostApprovalReport } from '../../protocolPostApproval.interface';
import MonitoringVisitReportCard from './components/MonitoringVisitReportCard';
import MonitoringVisitReportHeaderAction from './components/MonitoringVisitReportHeaderAction';

export function convertMeetingToReport(
  meetings: MeetingDetailsResponse[],
  protocolId: ID,
): PostApprovalReport[] {
  return meetings.map((meeting) => ({
    id: meeting.id,
    created_at: meeting.created_at,
    updated_at: meeting.updated_at,
    created_by_name: meeting.created_by.fullname,
    action_title: meeting.title,
    completed_at: meeting.meeting_date,
    visit_document: meeting.visit_document ?? [],
    action_details: meeting.agenda ?? '',
    meeting_date: meeting.meeting_date,
    location: meeting.location,
    action_taken: '',
    report_type: POST_APPROVAL_REPORT_TYPES.MONITORING_VISIT,
    decision_letter: '',
    decision_letter_path: '',
    guests: meeting?.guests ?? [],
    status: meeting.status as PostApprovalReport['status'],
    sae_report_type: POST_APPROVAL_SAE_REPORT_TYPES.INITIAL,
    date_of_initial_report: '',
    date_of_onset_of_sae: '',
    protocol: protocolId,
    meeting_decision:
      meeting.protocols?.find(
        (protocol) => String(protocol.protocol_id) === String(protocolId),
      )?.meeting_decision ?? '',
    related_files: meeting.visit_document ?? [],
    additional_notes: '',
    progress_reports: [],
  }));
}

export default function ProtocolMonitoringVisitReports() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolPostApprovalParams>();
  const [protocol] = useProtocolReview({
    protocolId: id as ID,
  });
  const monitoringVisitData = useFetch<
    'get',
    IListReponse<MeetingDetailsResponse>
  >(
    `/protocols/meetings`,
    'get',
    { enabled: !!id },
    `protocol=${id}&type=visit`,
  );
  const isVisitScheduled =
    Array.isArray(monitoringVisitData?.data?.data?.results) &&
    monitoringVisitData?.data?.data?.results?.filter(
      (meeting) => meeting?.status === 'scheduled',
    ).length > 0;
  const { isPureSecretaryRole } = useProtocolReviewUtils({
    protocolId: id,
  });

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Stack>
        <PostApprovalTitleComponent
          title={t('postApproval.protocolMonitoringVisitReports.title')}
          subtitle={t('postApproval.protocolMonitoringVisitReports.desc')}
          action={<MonitoringVisitReportHeaderAction />}
        />
        {!!protocol?.about?.is_marked_for_visit && !isVisitScheduled && (
          <Card radius="xl" withBorder bg="white" className="" py={rem(24)}>
            <Stack justify="center" align="center" gap={rem(4)}>
              <Text fz="body_l" fw={500} c="orange.7">
                This protocol is marked for monitoring visit.
              </Text>
              {isPureSecretaryRole && (
                <Text fz="caption_l" fw={400} c="dimmed">
                  Please schedule the monitoring visit to complete the protocol
                  review process.
                </Text>
              )}
            </Stack>
          </Card>
        )}
        {monitoringVisitData?.data?.data?.count ? (
          convertMeetingToReport(
            monitoringVisitData.data.data.results,
            id as ID,
          ).map((finalReport) => (
            <MonitoringVisitReportCard
              key={finalReport.id as string}
              finalReport={finalReport}
            />
          ))
        ) : (
          <NoPostApprovalData
            title="No Monitoring Visit Reports yet."
            subtitle="You will see monitoring visit reports after you submit monitoring visit reports."
          />
        )}
      </Stack>
    </Card>
  );
}
