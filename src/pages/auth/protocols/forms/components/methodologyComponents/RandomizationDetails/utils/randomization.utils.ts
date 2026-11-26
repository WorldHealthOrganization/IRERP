import { TMethodologyForm } from '@/interface/protocol.interface';

export function isRandomizedStudy(methodology: TMethodologyForm): boolean {
  if (methodology?.study_type !== 'interventional') return false;

  const studyDesign = methodology.study_design;
  const value =
    typeof studyDesign === 'string'
      ? studyDesign
      : studyDesign?.valueOf()?.toString();
  const randomizedLabels = new Set([
    'randomized_parallel_group_trial',
    'randomized_parallel_group_placebo_controlled_trial',
    'randomized_parallel_group_active_controlled_trial',
    'randomized_parallel_group_multiple_arm_trial',
    'randomized_crossover_trial',
    'cluster_randomized_trial',
    'randomized_factorial_trial',
  ]);

  return randomizedLabels.has(value || '');
}
