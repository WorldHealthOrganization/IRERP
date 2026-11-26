import { updatePendingField } from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { type IrcDetailsType } from '@/validations/irc.validation';
import { followUpRoomNoSchema } from '@/validations/ircFields.validation';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useTranslation from '@hooks/useTranslation';
import { Grid, Paper, rem, Stack, Text, useMantineTheme } from '@mantine/core';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import AddressFields from '../components/AddressFields';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';
import IrcFormElements from '../components/IrcFormElements';
import {
  getFollowUpZodError,
  updateFollowUpFieldError,
} from './utils/followUpMarkAsFixed.utils';

const IrcAddressDetails = ({ form }: PropsWithForm<IrcDetailsType>) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const theme = useMantineTheme();
  const { settings } = usePlatformSettings();
  const { type } = useParams();
  const isFollowUpMode = type === 'edit' || type === 'renew';
  const followUps = useSelector((state: RootState) => state.followup);

  const ircAddressSectionFollowUp = followUps?.followUps?.find(
    (f) => f.is_section && f.section === 'address',
  );

  const followUp =
    ircAddressSectionFollowUp?.status === 'fixed'
      ? followUps?.alreadyFixedFields?.find(
          (f) => f.field_name === 'is_irc_located_outside_institute',
        )
      : followUps.pendingFields?.find(
          (f) => f.field_name === 'is_irc_located_outside_institute',
        );

  const countryFieldFollowUp = followUps.pendingFields?.find(
    (f) => f.field_name === 'country',
  );
  const stateFieldFollowUp = followUps.pendingFields?.find(
    (f) => f.field_name === 'state',
  );
  const cityFieldFollowUp = followUps.pendingFields?.find(
    (f) => f.field_name === 'city',
  );

  const isIrcLocatedOutsideInstitute: boolean = isFollowUpMode
    ? followUp?.updated_value?.is_irc_located_outside_institute
      ? !!followUp?.updated_value?.is_irc_located_outside_institute
      : !!followUp?.form_value?.is_irc_located_outside_institute
    : !!form.getValues().is_irc_located_outside_institute;

  return (
    <Stack gap={rem(0)} mb={rem(26)} data-testid="address-details">
      <Text fz="body_m" mb={rem(8)} fw={500}>
        <Translation
          tkey="ircAddress.title"
          options={{
            IRC: settings?.erc_name,
          }}
        />
      </Text>
      <Paper bg="gray.0" radius={theme.radius.xl} p="md">
        <FormGeneratorWithIrcEditWrapper isSection sectionName="address">
          <IrcFormElements
            section="address"
            elementProps={{
              id: 'is_irc_located_outside_institute',
              type: 'switch',
              label: settings?.erc_name
                ? t('ircAddressDetails.inputs.label', {
                    IRC: settings?.erc_name,
                  })
                : t('ircAddressDetails.inputs.label', { IRC: 'IRC' }),
              description: (
                <>
                  Check this box if the {settings?.erc_name} operates from a
                  separate location.
                  <br />
                  If unchecked, the institution's address will be used.
                </>
              ),
              ...form.getInputProps('is_irc_located_outside_institute', {
                type: 'checkbox',
              }),
              manualControls: {
                checked(field) {
                  // @ts-expect-error fix later
                  return !!(Object.keys(field?.updated_value)?.length > 0
                    ? field?.updated_value?.is_irc_located_outside_institute
                    : field?.form_value?.is_irc_located_outside_institute);
                },
                onChange: (field, e) => {
                  dispatch(
                    updatePendingField({
                      ...field,
                      updated_value: {
                        is_irc_located_outside_institute: (
                          e as React.ChangeEvent<HTMLInputElement>
                        ).target.checked,
                      },
                      form_value: {
                        is_irc_located_outside_institute: (
                          e as React.ChangeEvent<HTMLInputElement>
                        ).target.checked,
                      },
                    }),
                  );
                  if ('target' in (e as React.ChangeEvent<HTMLInputElement>))
                    if (
                      (e as React.ChangeEvent<HTMLInputElement>).target.checked
                    ) {
                      if (!countryFieldFollowUp?.updated_value?.country)
                        updateFollowUpFieldError({
                          fieldName: 'country',
                          dispatch,
                          SectionFollowUpId:
                            ircAddressSectionFollowUp?.id as ID,
                          errorPayload: getFollowUpZodError('country'),
                        });
                      if (!stateFieldFollowUp?.updated_value?.state)
                        updateFollowUpFieldError({
                          fieldName: 'state',
                          dispatch,
                          SectionFollowUpId:
                            ircAddressSectionFollowUp?.id as ID,
                          errorPayload: getFollowUpZodError('state'),
                        });
                      if (!cityFieldFollowUp?.updated_value?.city)
                        updateFollowUpFieldError({
                          fieldName: 'city',
                          dispatch,
                          SectionFollowUpId:
                            ircAddressSectionFollowUp?.id as ID,
                          errorPayload: getFollowUpZodError('city'),
                        });
                    } else {
                      updateFollowUpFieldError({
                        fieldName: 'country',
                        dispatch,
                        SectionFollowUpId: ircAddressSectionFollowUp?.id as ID,
                        errorPayload: null,
                      });

                      updateFollowUpFieldError({
                        fieldName: 'city',
                        dispatch,
                        SectionFollowUpId: ircAddressSectionFollowUp?.id as ID,
                        errorPayload: null,
                      });

                      updateFollowUpFieldError({
                        fieldName: 'state',
                        dispatch,
                        SectionFollowUpId: ircAddressSectionFollowUp?.id as ID,
                        errorPayload: null,
                      });
                    }
                },
              },
            }}
          />
          {isIrcLocatedOutsideInstitute && (
            <AddressFields
              form={form}
              noStreetAddress={false}
              withRoomNo={true}
              withAsterisk
              ids={[`country`, `state`, `city`, `street_address`, `room_no`]}
            />
          )}
          {!isIrcLocatedOutsideInstitute && (
            <Grid>
              <Grid.Col span={3}>
                <IrcFormElements
                  section="address"
                  elementProps={{
                    id: 'room_no',
                    type: 'text',
                    label: 'Room No.',
                    placeholder: 'ex. 120A',
                    ...form.getInputProps('room_no'),
                  }}
                  validationSchema={followUpRoomNoSchema}
                />
              </Grid.Col>
            </Grid>
          )}
        </FormGeneratorWithIrcEditWrapper>
      </Paper>
    </Stack>
  );
};

export default IrcAddressDetails;
