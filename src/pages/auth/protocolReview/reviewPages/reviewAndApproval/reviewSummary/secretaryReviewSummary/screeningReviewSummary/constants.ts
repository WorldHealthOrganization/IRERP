import { WORKFLOW } from '../../components/workflow/WorkflowStep';

export const SCREENING = `${WORKFLOW}.screening`;

export type TScreeningStep = 'lead' | 'screening' | 'decision';

export const SCREENING_STEPS: TScreeningStep[] = [
  'lead',
  'screening',
  'decision',
];

export const SCREENING_STEP_IDS: Record<TScreeningStep, string> = {
  lead: 'screening-lead',
  screening: 'screening-review',
  decision: 'screening-decision',
};
