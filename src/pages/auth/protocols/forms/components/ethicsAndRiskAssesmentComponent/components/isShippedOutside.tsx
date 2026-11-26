import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Center, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export function IsShippedOutside() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  const visibilityIsShippedOutside =
    form.getValues().ethics?.collection_bio_samples === 'yes';
  const visibilityShippingReason =
    form.getValues().ethics?.is_shipped_outside === 'yes';

  form.watch('ethics.is_shipped_outside', ({ value }) => {
    if (value === 'no') {
      form.setFieldValue('ethics.shipping_reason', '');
    }
  });
  return (
    <Stack>
      {visibilityIsShippedOutside && (
        <ReduxFormField
          id="ethics.is_shipped_outside"
          reference="is_shipped_outside"
          reduxState={ethics}
          type="segmented"
          className="w-1/2 mt-2"
          label={
            <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.shippedOutside.label" />
          }
          description={
            <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.shippedOutside.desc" />
          }
          w="30%"
          data={[
            {
              value: 'yes',
              label: (
                <Center style={{ gap: 10 }}>
                  Yes
                  {form.getValues().ethics?.is_shipped_outside === 'yes' && (
                    <IconCheck />
                  )}
                </Center>
              ),
            },
            {
              value: 'no',
              label: (
                <Center style={{ gap: 10 }}>
                  No
                  {form.getValues().ethics?.is_shipped_outside === 'no' && (
                    <IconCheck />
                  )}
                </Center>
              ),
            },
          ]}
          key={form.key('ethics.is_shipped_outside')}
          {...form.getInputProps('ethics.is_shipped_outside')}
        />
      )}
      {visibilityShippingReason && (
        <ReduxFormField
          id="ethics.shipping_reason"
          reference="shipping_reason"
          reduxState={ethics}
          type="select"
          withAsterisk
          data={[
            {
              value: 'no_in_country_lab_capacity',
              label: 'No in-country lab capacity',
            },
            {
              value: 'part_of_quality_assurance',
              label: 'Part of quality assurance',
            },
          ]}
          label={
            <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.shippedReason.label" />
          }
          description={
            <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.shippedReason.desc" />
          }
          key={form.key('ethics.shipping_reason')}
          {...form.getInputProps('ethics.shipping_reason')}
        />
      )}
    </Stack>
  );
}
