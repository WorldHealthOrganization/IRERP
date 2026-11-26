import { rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import ResignModal from './ResignModal';

export const handleResignModalOpen = (id: ID) => {
  modals.open({
    centered: true,
    modalId: 'resignModal',
    withCloseButton: false,
    padding: rem(0),
    children: (
      <ResignModal
        id={`${id}/resign/`}
        mode="edit"
        submitMethod="post"
        disableGet
      />
    ),
  });
};
