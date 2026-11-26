import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import useTranslation from '@hooks/useTranslation';
import { useSelector } from 'react-redux';

export default function SelfSponsor() {
  const { t } = useTranslation();
  const { sponsorship_budget } = useSelector(selectProtocolReview);
  return (
    <>
      <ReduxViewComponent
        reference="is_self_sponsored"
        reduxState={sponsorship_budget}
        type="boolean"
        label={t('protocolReview.tabs.sponsorShip.selfSponsored.label')}
      />
    </>
  );
}
