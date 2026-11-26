import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function ConfirmEthicalComplianceFields() {
  const form = useProtocolFormContext();
  const {
    form: { routing },
  } = useSelector(selectProtocol);

  useEffect(() => {
    form.setFieldValue('routing.confirm_ethical_compliance', false);
  }, []);

  return (
    <ReduxFormField
      reduxState={routing}
      reference="confirm_ethical_compliance"
      id="confirm_ethical_compliance"
      type="switch"
      label={
        <Translation tkey="protocols.steps.protocolRoutingSummary.inputs.ethicsReview.label" />
      }
      description={
        <Translation tkey="protocols.steps.protocolRoutingSummary.inputs.ethicsReview.desc" />
      }
      {...form.getInputProps('routing.confirm_ethical_compliance', {
        type: 'checkbox',
      })}
    />
  );
}
