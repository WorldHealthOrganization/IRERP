import image from '@/assets/ircReview/pending-approval.png';
import { RootState } from '@/redux/store';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';
import { useSelector } from 'react-redux';
import Followup from '../../../../followup';
import ReviewStatusPage from '../../../../reviewStatus/reviewStatusPage';
import IrcRenewalStatus from './components/ircRenewalStatus';

export default function AdminRenewalSummaryComponent() {
  const { currentRenewal } = useSelector((state: RootState) => state.renewal);
  const { myIrc } = useSelector((state: RootState) => state.irc);
  const { settings } = usePlatformSettings();
  const ircStatus = getIrcStatus(myIrc);
  const isSubmitted =
    ircStatus &&
    [
      IRCSTATUS.ACTIVE_INITIAL_SUBMISSION,
      IRCSTATUS.ACTIVE_REVISED_SUBMISSION,
    ].includes(ircStatus);

  return (
    <>
      {myIrc?.under_renewal &&
        (currentRenewal ? currentRenewal?.status === 'draft' : true) && (
          <IrcRenewalStatus />
        )}
      {currentRenewal?.status === 'pending' &&
        myIrc?.under_renewal &&
        isSubmitted && (
          <ReviewStatusPage
            title="Renewal Submitted..."
            img={image}
            desc={`Your ${settings?.erc_name} renewal has been submitted and is currently under review. You’ll be notified as soon as a decision is made.`}
          />
        )}
      {currentRenewal?.status === 'pending' && <Followup />}
    </>
  );
}
