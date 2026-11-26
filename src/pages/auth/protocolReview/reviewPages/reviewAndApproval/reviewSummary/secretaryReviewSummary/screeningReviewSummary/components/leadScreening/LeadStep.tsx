import useTranslation from '@hooks/useTranslation';
import ProtocolStatusInitialSubmissionAction from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/initialSubmission/components/InitialSubmissionAction';
import { formatDate } from '@utils/date.utils';
import WorkflowStep from '../../../../components/workflow/WorkflowStep';
import { SCREENING, SCREENING_STEP_IDS } from '../../constants';
import { TLeadScreening } from '../../hooks/useLeadScreening';

export default function LeadStep({ screening }: { screening: TLeadScreening }) {
  const { t } = useTranslation();
  const { hasLead, review, stateOf } = screening;
  return (
    <WorkflowStep
      id={SCREENING_STEP_IDS.lead}
      number={1}
      title={t(`${SCREENING}.steps.lead`)}
      state={stateOf('lead')}
      summary={
        hasLead
          ? t(`${SCREENING}.lead.assigned`, {
              name: review?.assigned_ms_fullname,
              date: formatDate(review?.ms_assigned_date),
            })
          : t(`${SCREENING}.lead.none`)
      }
    >
      {!hasLead && <ProtocolStatusInitialSubmissionAction />}
    </WorkflowStep>
  );
}
