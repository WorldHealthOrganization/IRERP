import { updatePendingField } from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { ircAddressSchema } from '@/validations/irc.validation';
import { followUpRoomNoSchema } from '@/validations/ircFields.validation';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Grid, Stack, Title } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import valueExtractor from '@utils/valueExtractor';
import { ReactElement } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  getFollowUpZodError,
  updateFollowUpFieldError,
} from '../IrcDetails/utils/followUpMarkAsFixed.utils';
import IrcFormElements from './IrcFormElements';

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
  noStreetAddress = false,
  withRoomNo = false,
  withAsterisk = false,
}: AddressFieldsProps<T>) {
  const { t } = useTranslation();
  const { type } = useParams();
  const followUpMode = ['edit', 'renew'].includes(type as string);
  const dispatch = useDispatch();
  const followUps = useSelector((state: RootState) => state.followup);
  const ircAddressSectionFollowUp = followUps?.followUps?.find(
    (f) => f.is_section && f.section === 'address',
  );
  const isAlreadyFixedAddress = ircAddressSectionFollowUp?.status === 'fixed';
  const countryFieldFollowUp = isAlreadyFixedAddress
    ? followUps?.alreadyFixedFields?.find((f) => f.field_name === 'country')
    : followUps.pendingFields?.find((f) => f.field_name === 'country');

  const countryFieldVal = countryFieldFollowUp?.updated_value?.country
    ? countryFieldFollowUp?.updated_value?.country
    : countryFieldFollowUp?.form_value?.country;

  const stateFieldFollowUp = isAlreadyFixedAddress
    ? followUps?.alreadyFixedFields?.find((f) => f.field_name === 'state')
    : followUps.pendingFields?.find((f) => f.field_name === 'state');

  const stateFieldVal = stateFieldFollowUp?.updated_value?.state
    ? stateFieldFollowUp?.updated_value?.state
    : stateFieldFollowUp?.form_value?.state;

  const cityFieldFollowUp = isAlreadyFixedAddress
    ? followUps?.alreadyFixedFields?.find((f) => f.field_name === 'city')
    : followUps.pendingFields?.find((f) => f.field_name === 'city');

  return (
    <Stack px="xs">
      {legend && <Title order={4}>{legend}</Title>}
      <IrcFormElements
        section="address"
        elementProps={{
          id: ids[0],
          type: 'addr',
          addrType: 'country',
          label: 'address.country',
          // @ts-expect-error - fix later
          onChange: (value) => {
            form.setFieldValue(ids[0], value);
            // @ts-expect-error - fix later
            form.setFieldValue(ids[1], '');
            // @ts-expect-error - fix later
            form.setFieldValue(ids[2], '');
            // @ts-expect-error - fix later
            form.setFieldValue(ids[3], '');
          },
          value: valueExtractor(form.getValues(), ids[0]) as string,
          error: form.errors[ids[0]],
          withAsterisk: withAsterisk,
          manualControls: {
            value: (val) => {
              return val?.updated_value?.[ids[0]]
                ? val?.updated_value?.[ids[0]]
                : val?.form_value?.[ids[0]];
            },
            onChange: (field, value) => {
              const updatedValue = {
                ...field,
                updated_value: {
                  [ids[0]]: value,
                },
                form_value: {
                  [ids[0]]: value,
                },
              };
              dispatch(updatePendingField(updatedValue));
              if (updatedValue?.updated_value?.[ids[0]])
                updateFollowUpFieldError({
                  fieldName: ids[0],
                  dispatch,
                  SectionFollowUpId: ircAddressSectionFollowUp?.id as ID,
                  errorPayload: null,
                });

              dispatch(
                updatePendingField({
                  ...stateFieldFollowUp,
                  updated_value: {},
                  form_value: {},
                }),
              );
              updateFollowUpFieldError({
                fieldName: 'state',
                dispatch,
                SectionFollowUpId: ircAddressSectionFollowUp?.id as ID,
                errorPayload: getFollowUpZodError('state'),
              });
              dispatch(
                updatePendingField({
                  ...cityFieldFollowUp,
                  updated_value: {},
                  form_value: {},
                }),
              );
              updateFollowUpFieldError({
                fieldName: 'city',
                dispatch,
                SectionFollowUpId: ircAddressSectionFollowUp?.id as ID,
                errorPayload: getFollowUpZodError('city'),
              });
            },
          },
        }}
      />
      <Grid>
        <Grid.Col span={6}>
          <IrcFormElements
            section="address"
            elementProps={{
              type: 'addr',
              id: ids[1],
              addrType: 'state',
              label: 'address.state',
              countryId: followUpMode
                ? countryFieldVal
                : (valueExtractor(form.getValues(), ids[0]) as string),
              // @ts-expect-error - fix later
              onChange: (value) => {
                form.setFieldValue(ids[1], value);
                // @ts-expect-error - fix later
                form.setFieldValue(ids[2], '');
                // @ts-expect-error - fix later
                form.setFieldValue(ids[3], '');
              },
              value: valueExtractor(form.getValues(), ids[1]) as string,
              error: form.errors[ids[1]],
              withAsterisk: withAsterisk,
              manualControls: {
                onChange: (field, value) => {
                  const updatedValue = {
                    ...field,
                    updated_value: {
                      [ids[1]]: value,
                    },
                    form_value: {
                      [ids[1]]: value,
                    },
                  };
                  dispatch(updatePendingField(updatedValue));
                  if (updatedValue?.updated_value?.[ids[1]])
                    updateFollowUpFieldError({
                      fieldName: ids[1],
                      dispatch,
                      SectionFollowUpId: ircAddressSectionFollowUp?.id as ID,
                      errorPayload: null,
                    });

                  dispatch(
                    updatePendingField({
                      ...cityFieldFollowUp,
                      updated_value: {},
                      form_value: {},
                    }),
                  );
                },
              },
            }}
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <IrcFormElements
            section="address"
            elementProps={{
              type: 'addr',
              id: ids[2],
              addrType: 'city',
              label: 'address.city',
              countryId: followUpMode
                ? countryFieldVal
                : (valueExtractor(form.getValues(), ids[0]) as string),
              stateId: followUpMode
                ? stateFieldVal
                : (valueExtractor(form.getValues(), ids[1]) as string),
              // @ts-expect-error - fix later
              onChange: (value) => {
                form.setFieldValue(ids[2], value);
                // @ts-expect-error - fix later
                form.setFieldValue(ids[3], '');
              },
              value: valueExtractor(form.getValues(), ids[2]) as string,
              error: form.errors[ids[2]],
              withAsterisk: withAsterisk,
              manualControls: {
                onChange: (field, value) => {
                  const updatedValue = {
                    ...field,
                    updated_value: {
                      [ids[2]]: value,
                    },
                    form_value: {
                      [ids[2]]: value,
                    },
                  };
                  dispatch(updatePendingField(updatedValue));
                  if (updatedValue?.updated_value?.[ids[2]])
                    updateFollowUpFieldError({
                      fieldName: ids[2],
                      dispatch,
                      SectionFollowUpId: ircAddressSectionFollowUp?.id as ID,
                      errorPayload: null,
                    });
                },
              },
            }}
          />
        </Grid.Col>
        {!noStreetAddress && (
          <Grid.Col span={withRoomNo ? 9 : 12}>
            <IrcFormElements
              section="address"
              elementProps={{
                id: ids[3],
                label: <Translation tkey="address.streetAddress" />,
                type: 'address',
                placeholder: t('address.streetAddressPlaceholder'),
                ...form.getInputProps(ids[3]),
              }}
              validationSchema={ircAddressSchema.shape.street_address}
            />
          </Grid.Col>
        )}
        {withRoomNo && (
          <Grid.Col span={3}>
            <IrcFormElements
              section="address"
              elementProps={{
                type: 'text',
                id: ids[4],
                label: <Translation tkey="address.roomNo" />,
                placeholder: t('address.roomNoPlaceholder'),
                ...form.getInputProps(ids[4]),
              }}
              validationSchema={followUpRoomNoSchema}
            />
          </Grid.Col>
        )}
      </Grid>
    </Stack>
  );
}
