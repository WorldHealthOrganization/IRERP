import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import useTranslation from '@hooks/useTranslation';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function PaymentAndCompensation() {
  const { t } = useTranslation();
  const { ethics } = useSelector(selectProtocolReview);

  const canShowReimbursementFields =
    (!!ethics?.reimbursement_expenditure.value &&
      ethics?.reimbursement_expenditure.value !== 'none') ||
    (!!ethics?.reimbursement_incentive.value &&
      ethics?.reimbursement_incentive.value !== 'none');

  return (
    <ReduxViewGroupComponent
      label={
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.title" />
        </Text>
      }
      reference="payment_and_compensation"
      reduxState={ethics}
    >
      <Stack>
        {ethics?.has_human_subjects?.value && (
          <>
            <Paper radius="md" bg="gray.0">
              <Stack>
                <ReduxViewComponent
                  reference="reimbursement_expenditure"
                  reduxState={ethics}
                  type="text"
                  label={t(
                    'protocolReview.tabs.ethics.reimbursementExpenditure.label',
                  )}
                />

                <ReduxViewComponent
                  reference="reimbursement_incentive"
                  reduxState={ethics}
                  type="text"
                  label={t(
                    'protocolReview.tabs.ethics.reimbursementIncentive.label',
                  )}
                />

                {canShowReimbursementFields && (
                  <>
                    <ReduxViewComponent
                      reference="compensation_plan_description"
                      reduxState={ethics}
                      type="text"
                      label="Compensation Plan Description"
                    />

                    <ReduxViewComponent
                      reference="compensation_plan_not_applicable__value"
                      reduxState={ethics}
                      type="text"
                      label="Compensation Plan (travel, meals, and loss of wages)"
                    />

                    {Boolean(
                      ethics?.compensation_plan_not_applicable?.value,
                    ) && (
                      <ReduxViewComponent
                        reference="compensation_plan"
                        reduxState={ethics}
                        type="file"
                        label="Compensation Plan document"
                      />
                    )}
                  </>
                )}

                <ReduxViewComponent
                  reference="participant_cost_bearer"
                  reduxState={ethics}
                  type="multi-badge"
                  bg={'gray.1'}
                  label={t(
                    'protocolReview.tabs.ethics.participantCostBearer.label',
                  )}
                />
                <ReduxViewComponent
                  reference="free_treatment"
                  reduxState={ethics}
                  type="text"
                  label={t('protocolReview.tabs.ethics.freeTreatment.label')}
                />
                <ReduxViewComponent
                  reference="sae_compensation_normal"
                  reduxState={ethics}
                  type="text"
                  label="Compensation for Normal Adverse Events (SAEs)"
                />
                <ReduxViewComponent
                  reference="sae_compensation_serious"
                  reduxState={ethics}
                  type="text"
                  label={t(
                    'protocolReview.tabs.ethics.saeCompensationSerious.label',
                  )}
                />
                <ReduxViewComponent
                  reference="medical_treatment_until_causality"
                  reduxState={ethics}
                  type="text"
                  label={t('protocolReview.tabs.ethics.medicalTreatment.label')}
                />
                <ReduxViewComponent
                  reference="ancillary_care"
                  reduxState={ethics}
                  type="text"
                  label={t('protocolReview.tabs.ethics.ancillaryCare.label')}
                />
              </Stack>
            </Paper>
          </>
        )}
      </Stack>
    </ReduxViewGroupComponent>
  );
}
