import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { selectProtocolMeta } from '@/redux/slices/protocol.slice';
import SuspenseWrapper from '@components/SuspenseWrapper';
import { lazy } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import ProtocolReviewRenewAndApproval from './reviewAndApproval';

const ProtocolReviewSummary = lazy(() => import('./summary'));
const ProtocolReviewAboutResearch = lazy(() => import('./aboutResearch'));
const ProtocolReviewResearchTeamAndContactInfo = lazy(
  () => import('./researchTeamAndContactInfo'),
);
const ProtocolReviewMethodology = lazy(() => import('./methodology'));
const ProtocolReviewEthicsAndRiskAssessment = lazy(
  () => import('./ethicsAndRiskAssessment'),
);
const ProtocolReviewImplementationPlan = lazy(
  () => import('./implementationplan'),
);
const ProtocolReviewRoutingSummary = lazy(() => import('./routingSummary'));
const ProtocolReviewSponsorAndBudget = lazy(() => import('./sponsorAndBudget'));
const ProtocolReviewSupportingDocuments = lazy(
  () => import('./supportingDocuments'),
);
const ProtocolReviewPaymentDetails = lazy(() => import('./paymentDetails'));
const ProtocolReviewPostApproval = lazy(() => import('./postApproval'));

export default function ReviewPages() {
  const { step } = useParams<ProtocolReviewParams>();
  const isLoading = useSelector(selectProtocolMeta).isViewLoading;

  switch (step) {
    case PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewSummary />
        </SuspenseWrapper>
      );

    case PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewAboutResearch />
        </SuspenseWrapper>
      );

    case PROTOCOL_REVIEW_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewResearchTeamAndContactInfo />
        </SuspenseWrapper>
      );

    case PROTOCOL_REVIEW_ROUTE_STEPS.METHODOLOGY:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewMethodology />
        </SuspenseWrapper>
      );

    case PROTOCOL_REVIEW_ROUTE_STEPS.ETHICS_AND_RISK_ASSESSMENT:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewEthicsAndRiskAssessment />
        </SuspenseWrapper>
      );

    case PROTOCOL_REVIEW_ROUTE_STEPS.IMPLEMENTATION_PLAN:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewImplementationPlan />
        </SuspenseWrapper>
      );

    case PROTOCOL_REVIEW_ROUTE_STEPS.SPONSORSHIP_AND_BUDGET:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewSponsorAndBudget />
        </SuspenseWrapper>
      );

    case PROTOCOL_REVIEW_ROUTE_STEPS.SUPPORTING_DOCUMENTS:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewSupportingDocuments />
        </SuspenseWrapper>
      );

    case PROTOCOL_REVIEW_ROUTE_STEPS.PAYMENT:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewPaymentDetails />
        </SuspenseWrapper>
      );
    case PROTOCOL_REVIEW_ROUTE_STEPS.REVIEW_AND_APPROVAL:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewRenewAndApproval />
        </SuspenseWrapper>
      );
    case PROTOCOL_REVIEW_ROUTE_STEPS.PROTOCOL_ROUTING_SUMMARY:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewRoutingSummary />
        </SuspenseWrapper>
      );
    case PROTOCOL_REVIEW_ROUTE_STEPS.POST_APPROVAL:
      return (
        <SuspenseWrapper isLoading={isLoading}>
          <ProtocolReviewPostApproval />
        </SuspenseWrapper>
      );
    default:
      return <div>Step not implemented</div>;
  }
}
