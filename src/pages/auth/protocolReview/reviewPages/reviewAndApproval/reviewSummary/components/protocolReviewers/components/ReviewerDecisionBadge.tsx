import { PROTOCOL_DECISION_TYPES } from '@/constants/protocols';
import { IProtocolReviewer } from '@/interface/protocol.interface';
import { Badge } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

export default function ReviewerDecisionBadge({
  reviewer,
}: {
  reviewer: IProtocolReviewer;
}) {
  if (!reviewer.reviewer_decision) {
    return;
  }

  return (
    <Badge
      variant="filled"
      c={
        reviewer.reviewer_decision === PROTOCOL_DECISION_TYPES.APPROVED
          ? 'green.9'
          : reviewer.reviewer_decision === PROTOCOL_DECISION_TYPES.DECLINE
            ? 'red.9'
            : reviewer.reviewer_decision ===
                  PROTOCOL_DECISION_TYPES.MAJOR_REVISION ||
                reviewer.reviewer_decision ===
                  PROTOCOL_DECISION_TYPES.MINOR_REVISION
              ? 'orange.9'
              : 'orange.9'
      }
      bg={
        reviewer.reviewer_decision === PROTOCOL_DECISION_TYPES.APPROVED
          ? 'green.1'
          : reviewer.reviewer_decision === PROTOCOL_DECISION_TYPES.DECLINE
            ? 'red.1'
            : reviewer.reviewer_decision ===
                  PROTOCOL_DECISION_TYPES.MAJOR_REVISION ||
                reviewer.reviewer_decision ===
                  PROTOCOL_DECISION_TYPES.MINOR_REVISION
              ? 'orange.1'
              : 'orange.1'
      }
      radius="xl"
      tt="none"
      ta="center"
      fw={500}
    >
      Decision {normalizeSnakeCase(reviewer?.reviewer_decision)}
    </Badge>
  );
}
