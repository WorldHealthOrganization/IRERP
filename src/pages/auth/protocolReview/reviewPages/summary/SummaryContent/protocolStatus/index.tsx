import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import MakePaymentNotice from '@pages/auth/protocolReview/components/MakePaymentNotice';
import ConflictOfInterestNotices from '@pages/auth/protocolReview/components/conflictOfInterest';
import SecretaryConflictNotice from '@pages/auth/protocolReview/components/SecretaryConflictNotice';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { getProtocolReviewRoute } from '@pages/auth/protocolReview/utils';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { useNavigate, useParams } from 'react-router-dom';
import ProtocolStatusBase from '../../../components/protocolStatus/ProtocolStatusBase';
import PaymentAlertNotice from '../../components/PaymentAlertNotice';
import ProtocolReRoutingCard from '../../components/ProtocolReRoutingCard';
import ProtocolStatusScreening from './ProtocolStatusScreening';
import ProtocolStatusApproved from './protocolStatusApproved';

export default function ProtocolStatus() {
  const navigate = useNavigate();
  const { protocolId, id, type } = useParams<ProtocolReviewParams>();
  const protocolAppSettings = useAppSettings('protocol_settings');
  const {
    isAssignedToLS,
    isPureSecretaryRole,
    hasConflictedSecretaryRole,
    hasDelegatedProtocolAdminRole,
    isActiveStatus,
    isSubmitterRole,
    protocol,
    isProtocolFeeRequired,
  } = useProtocolReviewUtils({ protocolId });

  const paymentRequired =
    !!protocolAppSettings?.settings?.protocol_payment_required;

  const showPaymentNotice =
    isSubmitterRole &&
    paymentRequired &&
    !protocol?.payment &&
    isProtocolFeeRequired;

  const canReRouteProtocol =
    isPureSecretaryRole &&
    !isAssignedToLS &&
    !protocol?.summary?.reassign_ms &&
    isActiveStatus;

  const handleMakePayment = () => {
    navigate(
      getProtocolReviewRoute({
        id,
        type,
        step: PROTOCOL_REVIEW_ROUTE_STEPS.PAYMENT,
      }),
    );
  };

  return (
    <>
      {hasConflictedSecretaryRole && (
        <SecretaryConflictNotice audience="secretary" />
      )}
      {hasDelegatedProtocolAdminRole && (
        <SecretaryConflictNotice audience="protocol-admin" />
      )}
      <ConflictOfInterestNotices />
      {canReRouteProtocol && <ProtocolReRoutingCard />}
      {showPaymentNotice && (
        <MakePaymentNotice onMakePayment={handleMakePayment} />
      )}
      {isSubmitterRole && paymentRequired && isProtocolFeeRequired && (
        <PaymentAlertNotice />
      )}
      <ProtocolStatusBase
        screeningContent={<ProtocolStatusScreening />}
        approvedContent={<ProtocolStatusApproved />}
      />
    </>
  );
}
