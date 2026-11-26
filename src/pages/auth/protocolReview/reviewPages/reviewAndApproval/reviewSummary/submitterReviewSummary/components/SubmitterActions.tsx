import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { PROTOCOL_SUBMISSION_FORM_ROUTE } from '@/route-names';
import { Button, Flex } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import { useNavigate, useParams } from 'react-router-dom';
import useReviewSummary from '../../hooks/useReviewSummary';

export default function SubmitterActions() {
  const { type, id } = useParams<ProtocolReviewParams>();
  const navigate = useNavigate();
  const { status } = useReviewSummary();

  if (
    ![PROTOCOL_STATUS.INITIAL_SCREENING, PROTOCOL_STATUS.UNDER_REVIEW].includes(
      status,
    )
  ) {
    return null;
  }

  return (
    <Flex>
      <Button
        w="fit-content"
        variant="filled"
        type="button"
        rightSection={<IconArrowRight size={16} stroke={2} />}
        onClick={() =>
          navigate(
            createRoutePath(
              {
                type: type as string,
                step: PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
                id: id as string,
              },
              PROTOCOL_SUBMISSION_FORM_ROUTE,
            ),
          )
        }
      >
        Review Issues and Revise the Protocol
      </Button>
    </Flex>
  );
}
