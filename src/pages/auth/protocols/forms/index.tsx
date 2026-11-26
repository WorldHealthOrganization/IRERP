import { PROTOCOL_FORM_ROUTE_STEPS } from '@/constants/protocols';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { Box, Center, LoadingOverlay } from '@mantine/core';
import { ErrorState } from '@pages/errorElements';
import { lazy, PropsWithChildren, Suspense } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
const EthicsRiskAssessmentForm = lazy(
  () => import('./ethicsAndRiskAssessmentForm'),
);
const AboutYourResearchForm = lazy(() => import('./aboutYourResearchForm'));
const ResearchTeamForm = lazy(() => import('./researchTeamForm'));
const ImplementationPlanForm = lazy(() => import('./implementationPlanForm'));
const SupportingDocumentsForm = lazy(
  () => import('./supportingDocumentsForms'),
);
const MethodologyForm = lazy(() => import('./methodologyForm'));
const ProtocolRoutingSummaryForm = lazy(
  () => import('./protocolRoutingSummaryForm'),
);
const SponsorAndBudgetForm = lazy(() => import('./sponsorAndBudgetForm'));

const Wrapper = ({ children }: PropsWithChildren) => {
  const {
    meta: { isFormLoading },
  } = useSelector(selectProtocol);
  return (
    <Suspense
      fallback={
        <Center w="100%" h="100%">
          <LoadingOverlay visible loaderProps={{ type: 'bars', c: 'blue.6' }} />
        </Center>
      }
    >
      <Box pos="relative">
        {children}
        <Center w="100%" h="100%">
          <LoadingOverlay
            visible={isFormLoading}
            loaderProps={{ type: 'bars' }}
          />
        </Center>
      </Box>
    </Suspense>
  );
};

export default function ProtocolForms() {
  const { step } = useParams<{ step: PROTOCOL_FORM_ROUTE_STEPS }>();

  switch (step) {
    case PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH:
      return (
        <Wrapper>
          <AboutYourResearchForm />
        </Wrapper>
      );
    case PROTOCOL_FORM_ROUTE_STEPS.ETHICS_AND_RISK_ASSESSMENT:
      return (
        <Wrapper>
          <EthicsRiskAssessmentForm />
        </Wrapper>
      );
    case PROTOCOL_FORM_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO:
      return (
        <Wrapper>
          <ResearchTeamForm />
        </Wrapper>
      );

    case PROTOCOL_FORM_ROUTE_STEPS.SUPPORTING_DOCUMENTS:
      return (
        <Wrapper>
          <SupportingDocumentsForm />
        </Wrapper>
      );

    case PROTOCOL_FORM_ROUTE_STEPS.IMPLEMENTATION_PLAN:
      return (
        <Wrapper>
          <ImplementationPlanForm />
        </Wrapper>
      );

    case PROTOCOL_FORM_ROUTE_STEPS.METHODOLOGY:
      return (
        <Wrapper>
          <MethodologyForm />
        </Wrapper>
      );
    case PROTOCOL_FORM_ROUTE_STEPS.SPONSORSHIP_AND_BUDGET:
      return (
        <Wrapper>
          <SponsorAndBudgetForm />
        </Wrapper>
      );

    case PROTOCOL_FORM_ROUTE_STEPS.PROTOCOL_ROUTING_SUMMARY:
      return (
        <Wrapper>
          <ProtocolRoutingSummaryForm />
        </Wrapper>
      );

    default:
      throw new ErrorState({
        errorType: 'notFound',
        message: 'Protocol form step not found',
      });
  }
}
