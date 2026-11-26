import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';

import useTranslation from '@hooks/useTranslation';
import { Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';
const { useProtocolFormContext } = protocolForm;
export function VulnerableGroup() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  const { t } = useTranslation();

  const vulnerableVisibility = form.getValues().ethics?.has_safeguard === 'yes';

  form.watch('ethics.has_safeguard', ({ value }) => {
    if (value === 'no') {
      form.setFieldValue('ethics.vulnerable_group', []);
      form.setFieldValue('ethics.safeguard', 'no');
    }
  });

  return (
    <>
      {vulnerableVisibility && (
        <>
          <Stack gap={0}>
            <ReduxFormField
              reference="safeguard"
              reduxState={ethics}
              type="rich-text"
              withToolbar
              withAsterisk
              id="safeguard"
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.vulnerableParticipant.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.vulnerableParticipant.desc" />
              }
              placeholder={t(
                'protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.vulnerableParticipant.placeholder',
              )}
              key={form.key('ethics.safeguard')}
              {...form.getInputProps('ethics.safeguard')}
            />
          </Stack>
        </>
      )}
    </>
  );
}
