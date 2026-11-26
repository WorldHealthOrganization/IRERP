import { REIMBURSEMENT_OPTIONS } from '@/constants/protocols';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';

import useTranslation from '@hooks/useTranslation';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import ReimbursementCommonFields from './ReimbursementCommonFields';

const { useProtocolFormContext } = protocolForm;

export default function ReimbursementFields() {
  const { t } = useTranslation();
  const form = useProtocolFormContext();
  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  const canShowCommonFields =
    (!!form.getValues().ethics?.reimbursement_expenditure &&
      form.getValues().ethics?.reimbursement_expenditure !== 'none') ||
    (!!form.getValues().ethics?.reimbursement_incentive &&
      form.getValues().ethics?.reimbursement_incentive !== 'none');

  useEffect(() => {
    if (!canShowCommonFields) {
      form.setFieldValue('ethics.compensation_plan_description', '');
      form.setFieldValue('ethics.compensation_plan', []);
      form.setFieldValue('ethics.compensation_plan_not_applicable', false);
    }
  }, [canShowCommonFields]);

  return (
    <>
      <ReduxFormField
        reference="reimbursement_expenditure"
        reduxState={ethics}
        id="reimbursement_expenditure"
        type="select"
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantReimbursed.label" />
        }
        description={
          <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantReimbursed.desc" />
        }
        placeholder={t(
          'protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantReimbursed.placeholder',
        )}
        data={REIMBURSEMENT_OPTIONS}
        key={form.key('ethics.reimbursement_expenditure')}
        {...form.getInputProps('ethics.reimbursement_expenditure')}
      />

      <ReduxFormField
        reference="reimbursement_incentive"
        reduxState={ethics}
        id="reimbursement_incentive"
        type="select"
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantincentivized.label" />
        }
        description={
          <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantincentivized.desc" />
        }
        placeholder={t(
          'protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantincentivized.placeholder',
        )}
        data={REIMBURSEMENT_OPTIONS}
        key={form.key('ethics.reimbursement_incentive')}
        {...form.getInputProps('ethics.reimbursement_incentive')}
      />

      {canShowCommonFields && (
        <>
          <ReimbursementCommonFields />
        </>
      )}
    </>
  );
}
