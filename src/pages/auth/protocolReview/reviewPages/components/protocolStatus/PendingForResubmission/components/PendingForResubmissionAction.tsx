import { PROTOCOL_REVIEW_ROUTE_STEPS, ROLES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { PROTOCOL_REVIEW_ROUTE } from '@/route-names';
import { Button, Group } from '@mantine/core';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import { IconArrowRight } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import { NavLink, useParams } from 'react-router-dom';

export default function ProtocolStatusPendingForResubmissionAction() {
  const [currentRole] = useRole();
  const { id, type } = useParams<ProtocolReviewParams>();
  if (currentRole !== ROLES.SUBMITTER) {
    return;
  }

  return (
    <>
      <Group w="full" justify="center">
        <NavLink
          to={createRoutePath(
            {
              type: type as string,
              step: PROTOCOL_REVIEW_ROUTE_STEPS.REVIEW_AND_APPROVAL,
              id: id as string,
            },
            PROTOCOL_REVIEW_ROUTE,
          )}
        >
          <Button
            type="button"
            size="sm"
            variant="filled"
            rightSection={<IconArrowRight size={16} color="white" />}
          >
            Review Issues
          </Button>
        </NavLink>
      </Group>
    </>
  );
}
