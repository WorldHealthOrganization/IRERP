import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Center, Paper, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { IconCheck } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { useCountryData } from './hooks/useCountryData';
import ResearchCountry from './researchCountry';

const { useProtocolFormContext } = protocolForm;

export default function CountryRecruiment() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const generalSettings = useAppSettings('general');
  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);
  const { getCountryIdByCode } = useCountryData();

  form.watch('implementation_plan.is_multi_country_research', ({ value }) => {
    if (value === 'no') {
      const homeCountry = generalSettings?.settings?.system_country;
      if (homeCountry) {
        const id = getCountryIdByCode(homeCountry as string);
        if (id) {
          form.setFieldValue('implementation_plan.research_countries', [
            String(id),
          ]);
        }
      }
    }
  });

  return (
    <Stack gap={'sm'}>
      <>
        <Stack gap={0}>
          <Text fw={600} fz="body_m">
            {/* Countries of recruitment */}
            <Translation tkey="protocols.steps.implementationPlan.countryRecruitment.title" />
          </Text>
          <Text fz="caption_l" c="dimmed">
            {/* List all countries where participants will be enrolled. */}
            <Translation tkey="protocols.steps.implementationPlan.countryRecruitment.desc" />
          </Text>
        </Stack>
        <Paper bg="gray.1">
          <ReduxFormField
            reduxState={implementation_plan}
            reference="is_multi_country_research"
            id="is_multi_country_research"
            type="segmented"
            withAsterisk
            label={
              <Translation tkey="protocols.steps.implementationPlan.countryRecruitment.inputs.isMultiCountry.label" />
            }
            data={[
              {
                value: 'yes',
                label: (
                  <Center style={{ gap: 10 }}>
                    Yes
                    {form.getValues().implementation_plan
                      ?.is_multi_country_research === 'yes' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'no',
                label: (
                  <Center style={{ gap: 10 }}>
                    No
                    {form.getValues().implementation_plan
                      ?.is_multi_country_research === 'no' && <IconCheck />}
                  </Center>
                ),
              },
            ]}
            {...form.getInputProps(
              'implementation_plan.is_multi_country_research',
            )}
            mb="md"
          />
        </Paper>
        <ResearchCountry />
      </>
    </Stack>
  );
}
