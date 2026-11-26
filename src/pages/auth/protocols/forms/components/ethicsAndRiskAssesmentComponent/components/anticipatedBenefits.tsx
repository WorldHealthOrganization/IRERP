import { ANTICIPATED_BENIFITS_OPTIONS } from '@/constants/protocols';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export function AnticipatedBenefits() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { ethics },
  } = useSelector(selectProtocol);

  return (
    <>
      <ReduxFormField
        reference="anticipated_benefits"
        reduxState={ethics}
        id="ethics.anticipated_benefits"
        type="multi-select"
        withAsterisk
        description={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.anticipatedBenefits.desc',
        )}
        label={
          <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.anticipatedBenefits.label" />
        }
        placeholder={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.anticipatedBenefits.placeholder',
        )}
        helperText={t(
          'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.anticipatedBenefits.helperText',
        )}
        clearable
        data={ANTICIPATED_BENIFITS_OPTIONS}
        {...form.getInputProps('ethics.anticipated_benefits')}
        onChange={(value: string[]) => {
          let updatedValues = [...value];
          if (value?.pop() === 'none') {
            form.setFieldValue('ethics.anticipated_benefits', ['none']);
            return;
          }
          updatedValues = updatedValues?.filter((v) => v !== 'none');
          form.setFieldValue('ethics.anticipated_benefits', updatedValues);
        }}
      />
    </>
  );
}
