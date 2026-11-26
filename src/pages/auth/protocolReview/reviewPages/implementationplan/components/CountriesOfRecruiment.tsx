import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import useTranslation from '@hooks/useTranslation';
import { Paper } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function CountriesOfRecruiment() {
  const { t } = useTranslation();
  const { implementation_plan } = useSelector(selectProtocolReview);

  return (
    <Paper radius="md" bg="gray.0">
      <ReduxViewComponent
        reduxState={implementation_plan}
        reference="is_multi_country_research"
        type="boolean"
        label={t(
          'protocolReview.tabs.implementationPlan.countryRecruitment.multiCountry',
        )}
      />

      <ReduxViewComponent
        reduxState={implementation_plan}
        reference="countries_name"
        type="multi-badge"
        bg="gray.2"
        label={t(
          'protocolReview.tabs.implementationPlan.countryRecruitment.researchCountry',
        )}
      />
    </Paper>
  );
}
