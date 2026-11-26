import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import useTranslation from '@hooks/useTranslation';
import { useSelector } from 'react-redux';

export default function Province() {
  const { t } = useTranslation();
  const { implementation_plan: implementationPlanData } =
    useSelector(selectProtocolReview);

  return (
    <>
      <ReduxViewComponent
        reduxState={implementationPlanData}
        reference="nationwide_site_display"
        type="text"
        label={t(
          'protocolReview.tabs.implementationPlan.researchSites.nationwideResearchSites',
        )}
      />

      {(implementationPlanData?.provinces?.value?.length ?? 0) > 0 && (
        <ReduxViewComponent
          reduxState={implementationPlanData}
          reference="provinces_name"
          type="multi-badge"
          label={t(
            'protocolReview.tabs.implementationPlan.researchSites.province',
          )}
        />
      )}
    </>
  );
}
