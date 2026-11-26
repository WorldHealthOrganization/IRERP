import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import { Grid, Stack, Title } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import valueExtractor from '@utils/valueExtractor';
import { ReactElement } from 'react';
import { useSelector } from 'react-redux';
import protocolFormContext from '../../contexts/protocolFormContext';

const { useProtocolFormContext } = protocolFormContext;

interface AddressFieldsProps {
  legend?: string | ReactElement;
  disabled?: boolean;
  withAsterisk?: boolean;
  fieldPrefix?: string;
}

export default function AddressFields({
  legend,
  disabled = false,
  withAsterisk = false,
  fieldPrefix,
}: AddressFieldsProps) {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  const {
    form: { sponsorship_budget },
  } = useSelector(selectProtocol);

  const countryId = valueExtractor(
    form.getValues(),
    `${fieldPrefix}.country`,
  ) as string | undefined;
  const stateId = valueExtractor(form.getValues(), `${fieldPrefix}.state`) as
    string | undefined;

  return (
    <Stack>
      {legend && <Title order={4}>{legend}</Title>}
      <Grid>
        <Grid.Col span={4}>
          <ReduxFormField
            reference="country"
            reduxState={sponsorship_budget}
            id={`${fieldPrefix}.country`}
            type="addr"
            addrType={'country'}
            label={'Country'}
            disabled={disabled}
            key={form.key(`${fieldPrefix}.country`)}
            {...form.getInputProps(`${fieldPrefix}.country`)}
            withAsterisk={withAsterisk}
          />
        </Grid.Col>
        <Grid.Col span={4}>
          <ReduxFormField
            reference="state"
            reduxState={sponsorship_budget}
            type="addr"
            id={`${fieldPrefix}.state`}
            key={form.key(`${fieldPrefix}.state`)}
            addrType="state"
            label={'State'}
            countryId={countryId}
            disabled={disabled}
            {...form.getInputProps(`${fieldPrefix}.state`)}
            withAsterisk={withAsterisk}
          />
        </Grid.Col>
        <Grid.Col span={4}>
          <ReduxFormField
            reference="district"
            reduxState={sponsorship_budget}
            type="addr"
            id={`${fieldPrefix}.district`}
            key={form.key(`${fieldPrefix}.district`)}
            addrType="city"
            label={'City'}
            countryId={countryId}
            stateId={stateId}
            disabled={disabled}
            {...form.getInputProps(`${fieldPrefix}.district`)}
            withAsterisk={withAsterisk}
          />
        </Grid.Col>
      </Grid>
      <ReduxFormField
        reference="address"
        reduxState={sponsorship_budget}
        id={`${fieldPrefix}.address`}
        type="address"
        label={'Address'}
        disabled={disabled}
        placeholder="ex. House no.12, Lincoln Road, ABC Tole, Kalanki-12,Kathmandu 44600"
        key={form.key(`${fieldPrefix}.address`)}
        {...form.getInputProps(`${fieldPrefix}.address`)}
        withAsterisk={withAsterisk}
      />
    </Stack>
  );
}
