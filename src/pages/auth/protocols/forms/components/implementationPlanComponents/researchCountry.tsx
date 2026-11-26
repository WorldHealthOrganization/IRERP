import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useCountryData } from './hooks/useCountryData';

const { useProtocolFormContext } = protocolFormContext;

export default function ResearchCountry() {
  const { t } = useTranslation();
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);

  const {
    getCountryIdByCode,
    countryOptions,
    isLoading: isCountryLoading,
  } = useCountryData();

  const { settings, isLodind: isAppSettingLoading } = useAppSettings('general');

  const homeCountry = settings?.system_country;
  const studyType = form.getValues().methodology?.study_type;

  const isMultiCountry =
    form.getValues().implementation_plan?.is_multi_country_research === 'yes';

  const mandatoryCountryId = getCountryIdByCode(homeCountry as string);

  useEffect(() => {
    const currentCountries =
      form.getValues().implementation_plan?.research_countries;

    const id = getCountryIdByCode(homeCountry as string);
    if (!currentCountries?.length && !!id) {
      form.setFieldValue('implementation_plan.research_countries', [
        String(id),
      ]);
    }
  }, [homeCountry, studyType, isAppSettingLoading, isCountryLoading]);

  const handleCountryChange = (values: string[]) => {
    const mandatoryIdStr = String(mandatoryCountryId);

    if (isMultiCountry && mandatoryCountryId) {
      const updatedValues = values.includes(mandatoryIdStr)
        ? values
        : [mandatoryIdStr, ...values];

      form.setFieldValue(
        'implementation_plan.research_countries',
        updatedValues,
      );
    } else {
      form.setFieldValue('implementation_plan.research_countries', values);
    }
  };

  return (
    <ReduxFormField
      reduxState={implementation_plan}
      reference="research_countries"
      id="research_countries"
      type="multi-select"
      label={
        <Translation tkey="protocols.steps.implementationPlan.countryRecruitment.inputs.countries.label" />
      }
      data={countryOptions}
      searchable
      clearable
      placeholder={
        isMultiCountry
          ? t(
              'protocols.steps.implementationPlan.countryRecruitment.inputs.countries.placeholder',
            )
          : ''
      }
      loading={isCountryLoading || isAppSettingLoading}
      value={form.values.implementation_plan?.research_countries || []}
      onChange={handleCountryChange}
      mb="md"
      classNames={{
        pill: 'bg-[--mantine-color-blue-1] text-[--mantine-color-blue-10]',
        inputField: 'block',
        pillsList: '!flex-row',
      }}
      scrollAreaProps={{
        scrollbarSize: 20,
        scrollbars: 'y',
        type: 'always',
      }}
      {...(!isMultiCountry ? { readOnly: true } : {})}
    />
  );
}
