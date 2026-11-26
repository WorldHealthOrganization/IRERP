import { PROTOCOL_FORM_ROUTE_STEPS } from '@/constants/protocols';
import {
  IProtocolForm,
  ProtocolFormParams,
} from '@/interface/protocol.interface';
import {
  protocolFromReadinessQuery,
  useAboutYourResearchMutation,
  useEthicsAndAssessmentMutation,
  useImplementationPlanMutation,
  useMethodologyMutation,
  useProtocolRoutingMutation,
  useResearchAndContactInfoMutation,
  useSponsorAndBudgetMutation,
  useSupportingDocumentMutation,
} from '@/queries/protocolQuery';
import { AboutYourResearchSchema } from '@/validations/protocol/aboutYourResearch.validation';
import { EthicsAndRiskAssessmentSchema } from '@/validations/protocol/ethicsAndRiskAssessment.validation';
import { ImplementationPlanSchema } from '@/validations/protocol/implementationPlan.validation';
import { methodologySchema } from '@/validations/protocol/methodology.validation';
import { protocolRoutingSummarySchema } from '@/validations/protocol/protocolRoutingSummary.validation';
import { researchTeamSchema } from '@/validations/protocol/researchTeamAndContact.validation';
import { SponsorAndBudgetSchema } from '@/validations/protocol/sponsorAndBudget.validation';
import { supportingDocumentSchema } from '@/validations/protocol/supportingDocument.validation';
import queryClient from '@libs/queryClient';
import { UseFormReturnType } from '@mantine/form';
import { useParams } from 'react-router-dom';
import protocolFormContext from '../contexts/protocolFormContext';
import { setZodErrorsToForm } from '../utils';
import { transformAboutYourResearchValues } from '../utils/about.utils';
import { transformEthicsValues } from '../utils/ethics.utils';
import { transformImplementationPlanValues } from '../utils/implementationPlan.utils';
import { transformMehodologyValues } from '../utils/methodology.utils';
import { transformResearchTeamsValues } from '../utils/researchTeams.utils';
import { transformProtocolRoutingValues } from '../utils/routing.utils';
import { transformSponsorValues } from '../utils/sponsor.utils';
import { transformSupportingDocumentsValues } from '../utils/supportingDocuments.utils';

const { useProtocolFormContext } = protocolFormContext;

export default function useProtocolSubmitter() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const aboutYourResearchMutation = useAboutYourResearchMutation();
  const researchAndTeamMutation = useResearchAndContactInfoMutation();
  const methodologyMutation = useMethodologyMutation();
  const ethicsAndRiskAssesmentMutation = useEthicsAndAssessmentMutation();
  const implementationPlanMutation = useImplementationPlanMutation();
  const sponsorAndBudget = useSponsorAndBudgetMutation();
  const supportingDocumentMutation = useSupportingDocumentMutation();
  const protocolRoutingMutation = useProtocolRoutingMutation();
  const { id } = useParams<ProtocolFormParams>();

  async function validator(
    form: UseFormReturnType<IProtocolForm>,
    step: PROTOCOL_FORM_ROUTE_STEPS,
  ): Promise<boolean> {
    switch (step) {
      case PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH: {
        const parsed = AboutYourResearchSchema.safeParse(
          form.getValues().about,
        );
        if (parsed.error) {
          setZodErrorsToForm(form, parsed.error, {
            prefix: 'about',
          });
          return false;
        }
        return true;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO: {
        const parsed = researchTeamSchema.safeParse(
          form.getValues().research_team,
        );
        if (parsed.error) {
          setZodErrorsToForm(form, parsed.error, {
            prefix: 'research_team',
          });
          return false;
        }
        return true;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.METHODOLOGY: {
        const parsed = await methodologySchema.safeParse(
          form.getValues().methodology,
        );
        if (parsed.error) {
          setZodErrorsToForm(form, parsed.error, {
            prefix: 'methodology',
          });
          return false;
        }
        return true;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.ETHICS_AND_RISK_ASSESSMENT: {
        const parsed = EthicsAndRiskAssessmentSchema.safeParse(
          form.getValues().ethics,
        );
        if (parsed.error) {
          setZodErrorsToForm(form, parsed.error, {
            prefix: 'ethics',
          });
          return false;
        }
        return true;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.IMPLEMENTATION_PLAN: {
        const parsed = ImplementationPlanSchema({
          studyType: form?.getValues().methodology.study_type as string,
        }).safeParse(form.getValues().implementation_plan);
        if (parsed.error) {
          setZodErrorsToForm(form, parsed.error, {
            prefix: 'implementation_plan',
          });
          return false;
        }
        return true;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.SPONSORSHIP_AND_BUDGET: {
        const parsed = SponsorAndBudgetSchema.safeParse(
          form.getValues().sponsorship_budget,
        );
        if (parsed.error) {
          setZodErrorsToForm(form, parsed.error, {
            prefix: 'sponsorship_budget',
          });
          return false;
        }
        return true;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.SUPPORTING_DOCUMENTS: {
        const parsed = supportingDocumentSchema.safeParse(
          form.getValues().supporting_documents,
        );
        if (parsed.error) {
          setZodErrorsToForm(form, parsed.error, {
            prefix: 'supporting_documents',
          });
          return false;
        }
        return true;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.PROTOCOL_ROUTING_SUMMARY: {
        const parsed = protocolRoutingSummarySchema.safeParse(
          form.getValues().routing,
        );
        if (parsed.error) {
          setZodErrorsToForm(form, parsed.error, {
            prefix: 'routing',
          });
          return false;
        }
        return true;
      }
      default:
        return true;
    }
  }

  async function formSubmitter(step: PROTOCOL_FORM_ROUTE_STEPS) {
    form.setSubmitting(true);
    const isValid = await validator(form, step);
    if (!isValid) {
      throw new Error(
        'Invalid or missing fields. Please check the form for errors and try again.',
      );
    }
    let response;
    switch (step) {
      case PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH: {
        response = await aboutYourResearchMutation.mutateAsync(
          transformAboutYourResearchValues(form.getValues().about),
        );
        form.setFieldValue('about.id', String(response.data.id));
        break;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO: {
        response = await researchAndTeamMutation.mutateAsync(
          transformResearchTeamsValues(form.getValues().research_team),
        );
        form.setFieldValue('research_team.id', String(response.data.id));
        break;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.METHODOLOGY: {
        response = await methodologyMutation.mutateAsync(
          transformMehodologyValues(form.getValues().methodology),
        );
        form.setFieldValue('methodology.id', String(response.data.id));
        break;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.ETHICS_AND_RISK_ASSESSMENT: {
        response = await ethicsAndRiskAssesmentMutation.mutateAsync(
          transformEthicsValues(form.getValues().ethics),
        );
        form.setFieldValue('ethics.id', String(response.data.id));
        break;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.IMPLEMENTATION_PLAN: {
        response = await implementationPlanMutation.mutateAsync(
          transformImplementationPlanValues(
            form.getValues().implementation_plan,
          ),
        );
        form.setFieldValue('implementation_plan.id', String(response.data.id));
        break;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.SPONSORSHIP_AND_BUDGET: {
        response = await sponsorAndBudget.mutateAsync(
          transformSponsorValues(form.getValues().sponsorship_budget),
        );
        break;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.SUPPORTING_DOCUMENTS: {
        response = await supportingDocumentMutation.mutateAsync(
          transformSupportingDocumentsValues(
            form.getValues().supporting_documents,
          ),
        );
        break;
      }
      case PROTOCOL_FORM_ROUTE_STEPS.PROTOCOL_ROUTING_SUMMARY: {
        response = await protocolRoutingMutation.mutateAsync(
          transformProtocolRoutingValues(form.getValues().routing),
        );
        break;
      }

      default:
        break;
    }
    await queryClient.refetchQueries({
      queryKey: protocolFromReadinessQuery(id as ID).queryKey,
    });
    form.setSubmitting(false);
    return response;
  }
  return {
    formSubmitter,
  };
}
