import {
  protocolSettingFormSchema,
  TProtocolSettingFormSchema,
} from '@/validations/platform.validation';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useAppSettings, { appSettingsQueryOption } from '@hooks/useAppSettings';
import queryClient from '@libs/queryClient';
import {
  Button,
  Divider,
  Group,
  rem,
  ScrollAreaAutosize,
  Stack,
  Text,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDeviceFloppy } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useEffect } from 'react';
import Sidebar from '../Sidebar';
import ProtocolReviewDeadline from './components/ProtocolReviewDeadline';
import ProtocolRouting from './components/ProtocolRouting';
import ResearchTeamRequirement from './components/ResearchTeamRequirement';
import VerificationCriteria from './components/VerificationCriteria';

function ProtocolSettings({
  form,
  mutation,
}: PropsWithForm<TProtocolSettingFormSchema>) {
  const settings = useAppSettings(false, {
    filter: `group_name=protocol_settings`,
  });

  useEffect(() => {
    const result = settings.data?.data.results.reduce(
      (
        acc: { [x: string]: string | number | boolean | string[] | null },
        curr: {
          id?: string | number;
          field_value?: string | number | boolean | string[];
          field_key?: string;
          group_name?: string;
          field_label?: string;
          field_remarks?: string;
        },
      ) => {
        if (!curr.field_key) return acc;

        const key = curr.field_key.toLowerCase();

        let value: string[] | boolean | string | number | null = '';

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
        } else if (typeof curr.field_value === 'number') {
          value = curr.field_value;
        }

        const booleanKeys = new Set([
          'required_national_pi',
          'required_national_supervisor_for_student_research',
          'protocol_payment_required',
          'auto_route_interventional_to_national',
          'auto_route_multisite_to_national',
          'auto_route_budget_threshold_to_national',
          'auto_route_non_national_pi_sponsor_to_national',
          'auto_route_interventional_to_interventional_ircs',
        ]);

        const numberKeys = new Set([
          'protocol_budget_threshold',
          'review_deadline_days',
        ]);

        if (booleanKeys.has(key)) {
          value = value === 'true' || value === true;
        }

        if (numberKeys.has(key)) {
          const num = value === '' ? 0 : Number(value);
          value = !isNaN(num) ? num : 0;
        } else if (typeof value === 'number') {
          // Only convert to string if not in numberKeys
          value = String(value);
        }

        acc[key] = value;
        return acc;
      },
      {} as Record<string, string | number | boolean | string[] | null>,
    ) as Record<string, unknown>;

    form.setValues(result);
    form.resetDirty(result);
  }, [settings?.data]);

  return (
    <>
      <ScrollAreaAutosize
        mx="auto"
        w="full"
        mah="calc(100vh - 232px)"
        scrollbars="y"
        offsetScrollbars="present"
      >
        <Stack justify="center" gap={rem(16)}>
          <Stack gap={4}>
            <Text fz="body_m" fw={500}>
              <Translation tkey="protocolSettingFields.generalSettings.title" />
            </Text>
            <Text fz="caption_l" fw={400} c={'gray.7'}>
              <Translation tkey="protocolSettingFields.generalSettings.desc" />
            </Text>
          </Stack>
        </Stack>
        <Divider my="md" />
        <ResearchTeamRequirement form={form} />
        <Divider my="md" />
        <ProtocolRouting form={form} />
        <Divider my="md" />
        <VerificationCriteria form={form} />
        <Divider my="md" />
        <ProtocolReviewDeadline form={form} />
      </ScrollAreaAutosize>
      <Group gap={8}>
        <Button
          variant="light"
          c={'black'}
          onClick={() => form.reset()}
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
}

const EnhancedProtocolSettingForm = withForm<TProtocolSettingFormSchema>({
  url: 'app-settings',
  mode: 'controlled',
  initialValues: {
    required_national_pi: false,
    required_national_supervisor_for_student_research: false,
    protocol_payment_required: false,
    protocol_budget_threshold: 0,
    review_deadline_days: 0,
    auto_route_interventional_to_national: false,
    auto_route_multisite_to_national: false,
    auto_route_budget_threshold_to_national: false,
    auto_route_non_national_pi_sponsor_to_national: false,
    auto_route_interventional_to_interventional_ircs: false,
  },
  submitButton: {
    custom: true,
  },
  transformData: (values) => {
    return {
      required_national_pi: values?.required_national_pi ? 'true' : 'false',
      required_national_supervisor_for_student_research:
        values?.required_national_supervisor_for_student_research
          ? 'true'
          : 'false',
      protocol_payment_required: values?.protocol_payment_required
        ? 'true'
        : 'false',
      auto_route_interventional_to_national:
        values?.auto_route_interventional_to_national ? 'true' : 'false',
      protocol_budget_threshold: values?.protocol_budget_threshold
        ? values?.protocol_budget_threshold
        : 0,
      review_deadline_days: values?.review_deadline_days
        ? values?.review_deadline_days
        : 0,
      auto_route_multisite_to_national: values?.auto_route_multisite_to_national
        ? 'true'
        : 'false',
      auto_route_budget_threshold_to_national:
        values?.auto_route_budget_threshold_to_national ? 'true' : 'false',
      auto_route_non_national_pi_sponsor_to_national:
        values?.auto_route_non_national_pi_sponsor_to_national
          ? 'true'
          : 'false',
      auto_route_interventional_to_interventional_ircs:
        values?.auto_route_interventional_to_interventional_ircs
          ? 'true'
          : 'false',
    };
  },
  validationSchema: protocolSettingFormSchema,
  postSubmissionOptions: {
    onSuccess: async () => {
      await queryClient.ensureQueryData(
        appSettingsQueryOption(false, {
          filter: `group_name=protocol_settings`,
        }),
      );
      queryClient.refetchQueries(
        appSettingsQueryOption(false, {
          filter: `group_name=protocol_settings`,
        }),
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
})({ Component: ProtocolSettings });

const protocolSettingSettingContainer = () => {
  return (
    <Sidebar>
      <EnhancedProtocolSettingForm />
    </Sidebar>
  );
};

export default protocolSettingSettingContainer;
