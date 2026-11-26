import { TProtocolSettingFormSchema } from '@/validations/platform.validation';
import FormElements from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import { PropsWithForm } from '@hocs/withForm/withForm.types';

import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { rem, Stack, Text } from '@mantine/core';
import { useEffect } from 'react';
import { useAppSettings } from '../../../hooks/AppSetting';

export default function ProtocolRouting({
  form,
}: PropsWithForm<TProtocolSettingFormSchema>) {
  const { t } = useTranslation();

  const { settings, refetch } = useAppSettings('branding');

  useEffect(() => {
    refetch?.();
  }, []);

  useEffect(() => {
    if (!form.getValues().auto_route_budget_threshold_to_national) {
      form.setFieldValue('protocol_budget_threshold', 0);
    }
  }, [form.getValues().auto_route_budget_threshold_to_national]);

  return (
    <Stack>
      <Text fz="body_s" fw={500}>
        <Translation tkey="protocolSetting.generalSetting.protocolRouting.title" />
      </Text>
      {settings?.does_the_country_have_a_national_organization_committee ? (
        <Stack>
          <FormElements
            id="auto_route_interventional_to_national"
            type="switch"
            label={
              <Translation tkey="protocolSetting.generalSetting.protocolRouting.invertionalToNational.label" />
            }
            description={
              <Translation tkey="protocolSetting.generalSetting.protocolRouting.invertionalToNational.desc" />
            }
            {...form.getInputProps('auto_route_interventional_to_national', {
              type: 'checkbox',
            })}
          />
          <FormElements
            id="auto_route_multisite_to_national"
            type="switch"
            label={
              <Translation tkey="protocolSetting.generalSetting.protocolRouting.multisiteToNational.label" />
            }
            description={
              <Translation tkey="protocolSetting.generalSetting.protocolRouting.multisiteToNational.label" />
            }
            {...form.getInputProps('auto_route_multisite_to_national', {
              type: 'checkbox',
            })}
          />
          <FormElements
            id="auto_route_budget_threshold_to_national"
            type="switch"
            label={
              <Translation tkey="protocolSetting.generalSetting.protocolRouting.budgetThresoldToNational.label" />
            }
            {...form.getInputProps('auto_route_budget_threshold_to_national', {
              type: 'checkbox',
            })}
          />
          {form.getValues().auto_route_budget_threshold_to_national && (
            <FormElements
              ml={rem(50)}
              id="protocol_budget_threshold"
              w="75%"
              label={
                <Translation tkey="protocolSetting.generalSetting.protocolRouting.protocolBudgetThresold.label" />
              }
              type="number"
              placeholder={t(
                'protocolSetting.generalSetting.protocolRouting.protocolBudgetThresold.placeholder',
              )}
              {...form.getInputProps('protocol_budget_threshold')}
            />
          )}

          <HelperText
            helperText={
              <Translation tkey="protocolSetting.generalSetting.protocolRouting.protocolBudgetThresold.helperText" />
            }
          />
          <FormElements
            id="auto_route_non_national_pi_sponsor_to_national"
            type="switch"
            label={
              <Translation tkey="protocolSetting.generalSetting.protocolRouting.nonNationalPiSponsor.label" />
            }
            description={
              <Translation tkey="protocolSetting.generalSetting.protocolRouting.nonNationalPiSponsor.label" />
            }
            {...form.getInputProps(
              'auto_route_non_national_pi_sponsor_to_national',
              {
                type: 'checkbox',
              },
            )}
          />
        </Stack>
      ) : (
        <FormElements
          id="auto_route_interventional_to_interventional_ircs"
          type="switch"
          label={
            <Translation tkey="protocolSetting.generalSetting.protocolRouting.invertionalToInvertional.label" />
          }
          description={
            <Translation tkey="protocolSetting.generalSetting.protocolRouting.invertionalToInvertional.label" />
          }
          {...form.getInputProps(
            'auto_route_interventional_to_interventional_ircs',
            {
              type: 'checkbox',
            },
          )}
        />
      )}
    </Stack>
  );
}
