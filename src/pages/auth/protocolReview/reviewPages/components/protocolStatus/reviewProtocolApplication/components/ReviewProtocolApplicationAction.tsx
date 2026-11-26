import {
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { Button, Group } from '@mantine/core';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconArrowRight } from '@tabler/icons-react';
import { t } from '@utils/translation';
import { useNavigate } from 'react-router-dom';
import { handleOpenAcceptProtocolModal } from './AcceptProtocolModal';
import { handleOpenRejectProtocolModal } from './RejectProtocolModal';

export default function ProtocolStatusReviewProtocolApplicationAction() {
  const navigate = useNavigate();
  const [activeReview] = useProtocolActiveReview();
  const { protocolReviewRoute } = useProtocolReviewUtils({
    routeProps: {
      step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
    },
  });

  return (
    <>
      <Group w="full" justify="center" align="center">
        {activeReview?.reviewer_status === PROTOCOL_REVIEWER_STATUS.INVITED && (
          <>
            <Button
              type="button"
              size="sm"
              variant="filled"
              onClick={() => handleOpenAcceptProtocolModal(activeReview?.id)}
            >
              {t('protocolReview.statusPage.reviewApplication.acceptBtnLabel')}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="filled"
              color="red.7"
              onClick={() => handleOpenRejectProtocolModal()}
            >
              {t('protocolReview.statusPage.reviewApplication.rejectBtnLabel')}
            </Button>
          </>
        )}
        {activeReview?.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED &&
          activeReview?.status === PROTOCOL_REVIEW_STATUS.ASSIGNED && (
            <Button
              type="button"
              size="sm"
              variant="filled"
              rightSection={<IconArrowRight size={16} color="white" />}
              onClick={() => {
                navigate(protocolReviewRoute);
              }}
            >
              {t(
                'protocolReview.statusPage.reviewApplication.startReviewBtnLabel',
              )}
            </Button>
          )}
      </Group>
    </>
  );
}
