import { PROTOCOL_STAGES, PROTOCOL_STATUS, ROLES } from '@/constants/protocols';
import { t } from '@utils/translation';

export const protocolStatusMessage: Partial<
  Record<
    ROLES,
    Partial<Record<PROTOCOL_STATUS, Partial<Record<PROTOCOL_STAGES, string>>>>
  >
> = {
  [ROLES.SUBMITTER]: {
    [PROTOCOL_STATUS.INITIAL_SCREENING]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: t(
        'protocolReview.statusPage.submitter.initialScreening.initialSubmission.message',
      ),
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: t(
        'protocolReview.statusPage.submitter.initialScreening.pendingResubmission.message',
      ),
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: t(
        'protocolReview.statusPage.submitter.initialScreening.revisedResubmission.message',
      ),
    },

    [PROTOCOL_STATUS.UNDER_REVIEW]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: t(
        'protocolReview.statusPage.submitter.underReview.initialSubmission.message',
      ),
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: t(
        'protocolReview.statusPage.submitter.underReview.pendingResubmission.message',
      ),
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: t(
        'protocolReview.statusPage.submitter.underReview.revisedResubmission.message',
      ),
      [PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW]: t(
        'protocolReview.statusPage.submitter.underReview.underChairmanReview.message',
      ),
    },
  },

  [ROLES.SECRETARY]: {
    [PROTOCOL_STATUS.INITIAL_SCREENING]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: t(
        'protocolReview.statusPage.secretary.initialScreening.initialSubmission.message',
      ),
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.initialScreening.pendingResubmission.message',
      ),
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.initialScreening.revisedResubmission.message',
      ),
    },

    [PROTOCOL_STATUS.UNDER_REVIEW]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: t(
        'protocolReview.statusPage.secretary.underReview.initialSubmission.message',
      ),
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.underReview.pendingResubmission.message',
      ),
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.underReview.revisedResubmission.message',
      ),
      [PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW]: t(
        'protocolReview.statusPage.secretary.underReview.underChairmanReview.message',
      ),
    },
  },

  [ROLES.ADMIN_SECRETARY]: {
    [PROTOCOL_STATUS.INITIAL_SCREENING]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: t(
        'protocolReview.statusPage.secretary.initialScreening.initialSubmission.message',
      ),
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.initialScreening.pendingResubmission.message',
      ),
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.initialScreening.revisedResubmission.message',
      ),
    },

    [PROTOCOL_STATUS.UNDER_REVIEW]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: t(
        'protocolReview.statusPage.secretary.underReview.initialSubmission.message',
      ),
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.underReview.pendingResubmission.message',
      ),
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.underReview.revisedResubmission.message',
      ),
      [PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW]: t(
        'protocolReview.statusPage.secretary.underReview.underChairmanReview.message',
      ),
    },
  },

  [ROLES.ASSISTANT_SECRETARY]: {
    [PROTOCOL_STATUS.INITIAL_SCREENING]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: t(
        'protocolReview.statusPage.assistantSecretary.initialScreening.initialSubmission.message',
      ),
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.initialScreening.pendingResubmission.message',
      ),
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: t(
        'protocolReview.statusPage.secretary.initialScreening.revisedResubmission.message',
      ),
    },

    [PROTOCOL_STATUS.UNDER_REVIEW]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: t(
        'protocolReview.statusPage.assistantSecretary.underReview.initialSubmission.message',
      ),
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: t(
        'protocolReview.statusPage.assistantSecretary.underReview.pendingResubmission.message',
      ),
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: t(
        'protocolReview.statusPage.assistantSecretary.underReview.revisedResubmission.message',
      ),
      [PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW]: t(
        'protocolReview.statusPage.assistantSecretary.underReview.underChairmanReview.message',
      ),
    },
  },

  [ROLES.CHAIRMAN]: {
    [PROTOCOL_STATUS.INITIAL_SCREENING]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: '',
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: '',
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: '',
    },

    [PROTOCOL_STATUS.UNDER_REVIEW]: {
      [PROTOCOL_STAGES.INITIAL_SUBMISSION]: t(
        'protocolReview.statusPage.chairman.underReview.initialSubmission.message',
      ),
      [PROTOCOL_STAGES.PENDING_RESUBMISSION]: t(
        'protocolReview.statusPage.chairman.underReview.pendingResubmission.message',
      ),
      [PROTOCOL_STAGES.REVISED_RESUBMISSION]: t(
        'protocolReview.statusPage.chairman.underReview.revisedResubmission.message',
      ),
      [PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW]: t(
        'protocolReview.statusPage.chairman.underReview.underChairmanReview.message',
      ),
    },
  },
};
