import countries from '@/data/currencyCodes.json' assert { type: 'json' };
import {
  platformConfigurationSchema,
  TPlatformConfiguration,
} from '@/validations/platform.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useAppSettings, {
  appSettingsQueryOption,
  usePlatformSettings,
} from '@hooks/useAppSettings';
import queryClient from '@libs/queryClient';
import {
  Button,
  Divider,
  Group,
  rem,
  ScrollAreaAutosize,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDeviceFloppy } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useEffect } from 'react';
import Sidebar from './Sidebar';

const GeneralSetting = ({
  form,
  mutation,
}: PropsWithForm<TPlatformConfiguration>) => {
  const settings = useAppSettings(false, { filter: `group_name=general` });

  const dynamicIrc = usePlatformSettings();

  const countryCodes = () => {
    const codes =
      countries?.map((c) => ({
        value: c.country_code,
        label: c.country,
      })) || [];

    // Remove duplicates by 'value'
    const uniqueCodesMap = new Map();
    codes.forEach((code) => {
      if (!uniqueCodesMap.has(code.value)) {
        uniqueCodesMap.set(code.value, code);
      }
    });

    return Array.from(uniqueCodesMap.values());
  };
  const currencyCodes = () => {
    const codes =
      countries?.map((c) => ({
        value: c.currency_code,
        label: c.currency_code,
      })) || [];

    // Remove duplicates by 'value'
    const uniqueCodesMap = new Map();
    codes.forEach((code) => {
      if (!uniqueCodesMap.has(code.value)) {
        uniqueCodesMap.set(code.value, code);
      }
    });

    return Array.from(uniqueCodesMap.values());
  };

  useEffect(() => {
    const rawResult = settings.data?.data.results.reduce(
      (
        acc: Record<string, string | boolean | string[]>,
        curr: {
          id?: string | number;
          field_value?: string | boolean | string[];
          field_key?: string;
          group_name?: string;
          field_label?: string;
          field_remarks?: string;
        },
      ) => {
        const key = (curr.field_key ?? '').toLowerCase();
        let value: string[] | boolean | string = '';

        if (Array.isArray(curr.field_value)) {
          value = curr.field_value;
        } else if (typeof curr.field_value === 'string') {
          try {
            value = JSON.parse(curr.field_value.replace(/'/g, '"'));
          } catch {
            value = curr.field_value;
          }
        } else if (typeof curr.field_value === 'boolean') {
          value = curr.field_value;
        }

        const booleanKeys = new Set(['required_otp_login']);
        if (booleanKeys.has(key)) {
          value =
            // @ts-expect-error ignore
            value === 'true' || value === '1' || value === 1 || value === true;
          value = Boolean(value);
        }

        if (typeof value === 'number') {
          value = String(value);
        }

        acc[key] = value;
        return acc;
      },
      {},
    );

    if (rawResult) {
      const derivedFields: Record<string, unknown> = {};

      const standardDuration = Number(
        rawResult['standard_appointment_duration'],
      );
      if (standardDuration > 0) {
        derivedFields['is_standard_appointment_date'] = true;
      } else {
        derivedFields['is_standard_appointment_date'] = false;
      }

      const result = {
        ...rawResult,
        ...derivedFields,
      };

      form.setValues(result);
      form.resetDirty(
        rawResult &&
          (derivedFields as {
            support_email: string;
          }),
      );
    }
  }, [settings?.data]);

  const handleDiscard = () => {
    form.reset();
  };

  const renewDurationOptions = [
    { label: '1 year', value: '1' },
    { label: '2 years', value: '2' },
    { label: '3 years', value: '3' },
    { label: '4 years', value: '4' },
    { label: '5 years', value: '5' },
    { label: '6 years', value: '6' },
    { label: '7 years', value: '7' },
    { label: '8 years', value: '8' },
    { label: '9 years', value: '9' },
    { label: '10 years', value: '10' },
    { label: 'Lifetime', value: 'lifetime' },
  ];

  const appiontmentDateOptions = [
    { label: '1 year', value: '1' },
    { label: '2 years', value: '2' },
    { label: '3 years', value: '3' },
    { label: '4 years', value: '4' },
    { label: '5 years', value: '5' },
    { label: '6 years', value: '6' },
  ];

  const notifyBeforeOpitons = [
    { label: '1 month', value: '1' },
    { label: '2 month', value: '2' },
    { label: '3 month', value: '3' },
    { label: '4 month', value: '4' },
    { label: '5 month', value: '5' },
    { label: '6 month', value: '6' },
  ];

  const isFormLoading =
    settings?.isLoading || mutation?.isPending || form.submitting;

  useEffect(() => {
    if (mutation?.isSuccess) {
      form.resetDirty();
    }
  }, [mutation?.isSuccess]);

  useEffect(() => {
    if (form.getValues().is_standard_appointment_date === true) {
      const currentDuration = form.getValues().standard_appointment_duration;

      if (!currentDuration) {
        form.setFieldValue(
          'standard_appointment_duration',
          form.getValues().renew_duration,
        );
      }
    }
  }, [form.getValues().is_standard_appointment_date]);

  return (
    <>
      <ScrollAreaAutosize
        mx="auto"
        w="full"
        mah="calc(100vh - 232px)"
        scrollbars="y"
        offsetScrollbars="y"
      >
        <Group w={rem(720)}>
          <Stack justify="center" gap={rem(16)}>
            <Stack gap={4}>
              <Text fz="body_m" fw={500}>
                <Translation tkey="generalSetting.title" />
              </Text>
              <Text fz="caption_l" fw={400} c={'gray.7'}>
                <Translation tkey="generalSetting.description" />
              </Text>
            </Stack>
          </Stack>

          <Stack>
            <Stack gap={0}>
              <FormElements
                type="select"
                label="Country"
                id="system_country"
                data={countryCodes()}
                allowDeselect={false}
                searchable
                {...form.getInputProps('system_country')}
              />
            </Stack>
            <Stack gap={0}>
              <FormElements
                type="select"
                label="Currency"
                id="local_currency"
                data={currencyCodes()}
                searchable
                {...form.getInputProps('local_currency')}
              />
            </Stack>
            <Stack gap={0}>
              <Skeleton visible={isFormLoading}>
                <FormElements
                  type="email"
                  id="support_email"
                  description={<Translation tkey="generalSetting.email.info" />}
                  label={<Translation tkey="generalSetting.email.label" />}
                  placeholder="support@example.org"
                  {...form.getInputProps('support_email')}
                />
              </Skeleton>
            </Stack>

            <Stack gap={rem(16)}>
              <Skeleton visible={isFormLoading}>
                <FormElements<'select'>
                  id="renew_duration"
                  type="select"
                  description={
                    <Translation tkey="generalSetting.renewalDuration.info" />
                  }
                  label={
                    <Translation
                      tkey="generalSetting.renewalDuration.label"
                      options={{
                        IRC: dynamicIrc.settings?.erc_name || 'IRC',
                      }}
                    />
                  }
                  defaultValue={3}
                  data={renewDurationOptions}
                  {...form.getInputProps('renew_duration')}
                />
              </Skeleton>
              {form.getValues().renew_duration !== 'lifetime' && (
                <Skeleton visible={isFormLoading}>
                  <FormElements<'select'>
                    id="renewal_warning_duration"
                    type="select"
                    label={
                      <Translation tkey="generalSetting.renewWarning.label" />
                    }
                    description={
                      <Translation
                        tkey="generalSetting.renewWarning.info"
                        options={{
                          IRC: dynamicIrc.settings?.erc_name || 'IRC',
                        }}
                      />
                    }
                    defaultValue={'3'}
                    data={notifyBeforeOpitons}
                    {...form.getInputProps('renewal_warning_duration')}
                  />
                </Skeleton>
              )}
              <Skeleton visible={isFormLoading}>
                <FormElements
                  id="is_standard_appointment_date"
                  type="switch"
                  label={`Standard Appointment date for ${dynamicIrc.settings?.erc_name}`}
                  {...form.getInputProps('is_standard_appointment_date', {
                    type: 'checkbox',
                  })}
                />
              </Skeleton>

              {form.getValues().is_standard_appointment_date && (
                <Skeleton visible={isFormLoading}>
                  <FormElements<'select'>
                    id="standard_appointment_duration"
                    type="select"
                    ml={rem(50)}
                    label={
                      <Translation tkey="generalSetting.standardAppointment.label" />
                    }
                    defaultValue={3}
                    data={appiontmentDateOptions}
                    {...form.getInputProps('standard_appointment_duration')}
                  />
                </Skeleton>
              )}

              <Divider />
              <Skeleton visible={isFormLoading}>
                <FormElements
                  type="switch"
                  id="required_otp_login"
                  label={<Translation tkey="generalSetting.otpRequire.label" />}
                  description={
                    <Translation tkey="generalSetting.otpRequire.description" />
                  }
                  {...form.getInputProps('required_otp_login', {
                    type: 'checkbox',
                  })}
                />
              </Skeleton>
            </Stack>
          </Stack>
        </Group>
      </ScrollAreaAutosize>
      <Divider />

      <Group gap={8}>
        <Button
          variant="light"
          c={'black'}
          onClick={handleDiscard}
          data-testid="discard-button"
        >
          <Translation tkey="generalSetting.discardBtn" />
        </Button>

        <Button
          leftSection={<IconDeviceFloppy />}
          type="submit"
          disabled={!form.isDirty()}
          data-testid="submit-button"
          loading={mutation?.isPending}
        >
          <Translation tkey="generalSetting.saveBtn" />
        </Button>
      </Group>
    </>
  );
};

const GeneralSettingForm = withForm<TPlatformConfiguration>({
  url: '/app-settings/?limit=all',
  mode: 'controlled',
  initialValues: {
    renew_duration: undefined,
    support_email: '',
    support_phone: '',
  },
  validationSchema: platformConfigurationSchema,
  submitButton: {
    custom: true,
  },
  onValuesChange(values) {
    if (values.is_standard_appointment_date === false) {
      values.standard_appointment_duration = null;
    }
  },

  transformData: (values) => {
    const { is_standard_appointment_date, ...rest } = values;
    return {
      ...rest,
      required_otp_login: values.required_otp_login ? '1' : '0',
      standard_appointment_duration: values.standard_appointment_duration
        ? values.standard_appointment_duration
        : '0',
      renewal_warning_duration:
        values.renew_duration === 'lifetime'
          ? ''
          : values.renewal_warning_duration,
    };
  },
  postSubmissionOptions: {
    onSuccess: async () => {
      await queryClient.ensureQueryData(
        appSettingsQueryOption(false, { filter: `group_name=general` }),
      );
      queryClient.refetchQueries(
        appSettingsQueryOption(false, { filter: `group_name=general` }),
      );
      notifications.show({
        id: 'app-setting-success',
        color: 'green',
        title: 'Success!',
        message: <Translation tkey="appSetting.submitSuccessMessage" />,
        autoClose: 3000,
        withCloseButton: true,
      });
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  },
})({ Component: GeneralSetting });

const GeneralSettingContainer = () => {
  return (
    <Sidebar>
      <GeneralSettingForm />
    </Sidebar>
  );
};

export default GeneralSettingContainer;
