import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { IProtocolListItem } from '@/interface/protocol.interface';
import { getProtocolReviewRoute } from '@pages/auth/protocolReview/utils';

export function getRouteSteps({
  options,
}: {
  options: {
    type: 'form' | 'review';
    hasPayment?: boolean;
    hasRoutingSummary?: boolean;
    hasPostApproval?: boolean;
    hasResearchTeam?: boolean;
    hasSponsor?: boolean;
    hasReviewTab?: boolean;
  };
}): [
  PROTOCOL_FORM_ROUTE_STEPS[] | PROTOCOL_REVIEW_ROUTE_STEPS[],
  count: number,
] {
  const {
    type,
    hasPayment = false,
    hasRoutingSummary = false,
    hasPostApproval = false,
    hasResearchTeam = false,
    hasSponsor = false,
    hasReviewTab = false,
  } = options;
  let steps: PROTOCOL_FORM_ROUTE_STEPS[] | PROTOCOL_REVIEW_ROUTE_STEPS[] = [];

  if (type === 'form') {
    steps = Object.values(PROTOCOL_FORM_ROUTE_STEPS);
    steps = hasRoutingSummary
      ? steps
      : steps.filter(
          (step) => step !== PROTOCOL_FORM_ROUTE_STEPS.PROTOCOL_ROUTING_SUMMARY,
        );
  } else if (type === 'review') {
    steps = Object.values(PROTOCOL_REVIEW_ROUTE_STEPS);
    steps = hasPayment
      ? steps
      : steps.filter((step) => step !== PROTOCOL_REVIEW_ROUTE_STEPS.PAYMENT);
    steps = hasPostApproval
      ? steps
      : steps.filter(
          (step) => step !== PROTOCOL_REVIEW_ROUTE_STEPS.POST_APPROVAL,
        );
    steps = hasResearchTeam
      ? steps
      : steps.filter(
          (step) =>
            step !== PROTOCOL_REVIEW_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO,
        );
    steps = hasSponsor
      ? steps
      : steps.filter(
          (step) => step !== PROTOCOL_REVIEW_ROUTE_STEPS.SPONSORSHIP_AND_BUDGET,
        );
    steps = hasReviewTab
      ? steps
      : steps.filter(
          (step) => step !== PROTOCOL_REVIEW_ROUTE_STEPS.REVIEW_AND_APPROVAL,
        );
  }

  return [steps, steps.length];
}

export const getProtocolViewRoute = ({
  id,
  status,
  type: submissionType,
  step: reviewStep,
}: Partial<IProtocolListItem> & {
  type?: PROTOCOL_FORM_SUBMISSION_TYPE;
  step?: PROTOCOL_REVIEW_ROUTE_STEPS;
}) => {
  let type;

  switch (status) {
    case PROTOCOL_STATUS.INITIAL_SCREENING:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.SCREENING;
      break;

    case PROTOCOL_STATUS.UNDER_REVIEW:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.UNDER_REVIEW;
      break;

    case PROTOCOL_STATUS.APPROVED:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.APPROVED;
      break;

    case PROTOCOL_STATUS.COMPLETED:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.APPROVED;
      break;

    case PROTOCOL_STATUS.REJECTED:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.REJECTED;
      break;

    case PROTOCOL_STATUS.WITHDRAWN:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.WITHDRAWN;
      break;

    case PROTOCOL_STATUS.TERMINATED:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.TERMINATED;
      break;

    case PROTOCOL_STATUS.SUSPENDED:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.SUSPENDED;
      break;

    case PROTOCOL_STATUS.IN_ACTIVE:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.INACTIVE;
      break;

    default:
      type = PROTOCOL_FORM_SUBMISSION_TYPE.SCREENING;
      break;
  }

  const route = getProtocolReviewRoute({
    id: id as string,
    type: submissionType || type,
    step: reviewStep || PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
  });

  return route;
};
