import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { useSelector } from 'react-redux';
import RoutingReason from './RoutingReason';
import SiteIrcs from './SiteIrcs';

export default function RoutingViewFields() {
  const { routing } = useSelector(selectProtocolReview);
  return (
    <>
      <ReduxViewComponent
        reduxState={routing}
        reference="irc_name"
        type="text"
        label={
          <Translation tkey="protocols.steps.protocolRoutingSummary.assigned.label" />
        }
      />
      <RoutingReason />
      <SiteIrcs />
    </>
  );
}
