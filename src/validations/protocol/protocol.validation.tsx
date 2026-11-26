import { z } from 'zod';
import { AboutYourResearchSchema } from './aboutYourResearch.validation';
import { EthicsAndRiskAssessmentSchema } from './ethicsAndRiskAssessment.validation';
import { ImplementationPlanSchema } from './implementationPlan.validation';
import { methodologySchema } from './methodology.validation';
import { protocolRoutingSummarySchema } from './protocolRoutingSummary.validation';
import { researchTeamSchema } from './researchTeamAndContact.validation';
import { reviewAndRenewalSchema } from './reviewAndRenewal.validation';
import { SponsorAndBudgetSchema } from './sponsorAndBudget.validation';
import { supportingDocumentSchema } from './supportingDocument.validation';

const protocolValdationSchema = z.object({
  about: AboutYourResearchSchema,
  sponsorship_budget: SponsorAndBudgetSchema,
  ethics: EthicsAndRiskAssessmentSchema,
  research_team: researchTeamSchema,
  supporting_documents: supportingDocumentSchema,
  methodology: methodologySchema,
  implementation_plan: ImplementationPlanSchema({}),
  routing: protocolRoutingSummarySchema,
  reviewAndRenewal: reviewAndRenewalSchema,
});

export default protocolValdationSchema;
