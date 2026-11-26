import { SAE_COMPENSATION_OPTIONS } from '@/constants/protocols';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export function SaeCompensation() {
  const form = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { ethics },
  } = useSelector(selectProtocol);

  return (
    <>
      <ReduxFormField
        reference="sae_compensation_normal"
        reduxState={ethics}
        id="ethics.sae_compensation_normal"
        type="select"
        withAsterisk
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.saeCompensationNormal.label" />
        }
        placeholder={t(
          'protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.saeCompensationNormal.placeholder',
        )}
        description={
          <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.saeCompensationNormal.desc" />
        }
        // fixed data
        data={SAE_COMPENSATION_OPTIONS}
        key={form.key('ethics.sae_compensation_normal')}
        {...form.getInputProps('ethics.sae_compensation_normal')}
      />
      <ReduxFormField
        reference="sae_compensation_serious"
        reduxState={ethics}
        withAsterisk
        id="ethics.sae_compensation_serious"
        type="select"
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.saeCompensationSerious.label" />
        }
        description={
          <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.saeCompensationSerious.desc" />
        }
        placeholder={t(
          'protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.saeCompensationSerious.placeholder',
        )}
        data={SAE_COMPENSATION_OPTIONS}
        key={form.key('ethics.sae_compensation_serious')}
        {...form.getInputProps('ethics.sae_compensation_serious')}
      />
    </>
  );
}
