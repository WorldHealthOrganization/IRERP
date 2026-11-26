import { Button, ThemeIcon } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { handleAssignReviewerModal } from '../../components/assignReviewer/modals/AssignReviewerModal';
import { PostApprovalReport } from '../protocolPostApproval.interface';

export default function AssignReviewerButton({
  data,
}: {
  data: PostApprovalReport;
}) {
  if (!data?.id) return;
  return (
    <Button
      size="sm"
      variant="outline"
      className="border-gray-300"
      rightSection={
        <ThemeIcon size="xs" variant="transparent">
          <IconPlus />
        </ThemeIcon>
      }
      onClick={() => handleAssignReviewerModal(data.id)}
    >
      Assign Reviewer
    </Button>
  );
}
