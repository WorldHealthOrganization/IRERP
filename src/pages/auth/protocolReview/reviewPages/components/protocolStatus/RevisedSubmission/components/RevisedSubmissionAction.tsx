import { PROTOCOL_REVIEW_ROUTE_STEPS, ROLES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import { Button, Group } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import { IconArrowRight } from '@tabler/icons-react';
import { NavLink, useParams } from 'react-router-dom';

export default function ProtocolStatusRevisedSubmissionAction() {
  const [currentRole] = useRole();
  const { id } = useParams<ProtocolReviewParams>();
  const { protocolReviewRoute } = useProtocolReviewUtils({
    routeProps: {
      id: id as string,
      step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
    },
  });

  if (currentRole === ROLES.SUBMITTER) {
    return;
  }

  return (
    <>
      <Group w="full" justify="center">
        <NavLink to={protocolReviewRoute}>
          <Button
            type="button"
            size="sm"
            variant="filled"
            rightSection={<IconArrowRight size={16} color="white" />}
          >
            <Translation tkey="protocolReview.tabs.review.actions.reviewProtocol" />
          </Button>
        </NavLink>
      </Group>
    </>
  );
}
