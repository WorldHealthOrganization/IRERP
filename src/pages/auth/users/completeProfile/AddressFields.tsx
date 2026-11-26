import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Grid, Stack, Title } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import valueExtractor from '@utils/valueExtractor';
import { ReactElement } from 'react';

interface AddressFieldsProps<T extends Record<string, unknown>> {
  type?: 'permanent' | 'temporary';
  legend?: string | ReactElement;
  form: UseFormReturnType<T>;
  ids: [string, string, string, string, ...string[]];
  noStreetAddress?: boolean;
  withRoomNo?: boolean;
  disabled?: boolean;
  withAsterisk?: boolean;
}

export default function AddressFields<T extends Record<string, unknown>>({
  legend,
  form,
  ids,
  type = 'temporary',
  noStreetAddress = false,
  withRoomNo = false,
  disabled = false,
  withAsterisk = false,
}: AddressFieldsProps<T>) {
  const { t } = useTranslation();

  return (
    <Stack px="xs">
      {legend && <Title order={4}>{legend}</Title>}
      <FormElements<'addr'>
        type="addr"
        id={ids[0]}
        addrType="country"
        label="address.country"
        onChange={(value) => {
          // @ts-expect-error - fix later
          form.setFieldValue(ids[0], value);
          // @ts-expect-error - fix later
          form.setFieldValue(ids[1], '');
          // @ts-expect-error - fix later
          form.setFieldValue(ids[2], '');
          // @ts-expect-error - fix later
          form.setFieldValue(ids[3], '');
        }}
        disabled={disabled}
        value={valueExtractor(form.getValues(), ids[0]) as string}
        error={form.errors[ids[0]]}
        withAsterisk={withAsterisk}
      />
      <Grid>
        <Grid.Col span={6}>
          <FormElements<'addr'>
            type="addr"
            id={ids[1]}
            addrType="state"
            label="address.state"
            countryId={valueExtractor(form.getValues(), ids[0]) as string}
            onChange={(value) => {
              // @ts-expect-error - fix later
              form.setFieldValue(ids[1], value);
              // @ts-expect-error - fix later
              form.setFieldValue(ids[2], '');
              // @ts-expect-error - fix later
              form.setFieldValue(ids[3], '');
            }}
            disabled={disabled}
            value={valueExtractor(form.getValues(), ids[1]) as string}
            error={form.errors[ids[1]]}
            withAsterisk={withAsterisk}
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <FormElements<'addr'>
            type="addr"
            id={ids[2]}
            addrType="city"
            label="address.city"
            countryId={valueExtractor(form.getValues(), ids[0]) as string}
            stateId={valueExtractor(form.getValues(), ids[1]) as string}
            onChange={(value) => {
              // @ts-expect-error - fix later
              form.setFieldValue(ids[2], value);
              // @ts-expect-error - fix later
              form.setFieldValue(ids[3], '');
            }}
            disabled={disabled}
            value={valueExtractor(form.getValues(), ids[2]) as string}
            error={form.errors[ids[2]]}
            withAsterisk={withAsterisk}
          />
        </Grid.Col>
        {!noStreetAddress && (
          <Grid.Col span={withRoomNo ? 9 : 12}>
            <FormElements<'address'>
              id={ids[3]}
              label={<Translation tkey="address.streetAddress" />}
              type="address"
              placeholder={t('address.streetAddressPlaceholder')}
              {...form.getInputProps(ids[3])}
              disabled={disabled}
              withAsterisk={withAsterisk}
            />
          </Grid.Col>
        )}
        {withRoomNo && (
          <Grid.Col span={3}>
            <FormElements
              type="text"
              id={ids[4]}
              label={<Translation tkey="address.roomNo" />}
              placeholder={t('address.roomNoPlaceholder')}
              {...form.getInputProps(ids[4])}
              disabled={disabled}
              withAsterisk={withAsterisk}
            />
          </Grid.Col>
        )}
      </Grid>
      {type === 'temporary' && (
        <FormElements<'switch'>
          type="switch"
          color="green"
          label={<Translation tkey="address.isDifferentAddress" />}
          {...form.getInputProps('is_different_address', { type: 'checkbox' })}
          disabled={disabled}
        />
      )}
    </Stack>
  );
}
