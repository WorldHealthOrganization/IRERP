import CommentIcon from '@/assets/components/CommentIcon';
import { ROLES } from '@/constants/protocols';
import { CommentFormType } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Box, Button, Flex, Group, rem } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import React from 'react';
import { useParams } from 'react-router-dom';
import { useCommentContext } from '../contexts/commentContext';

interface AddCommentButtonsProps {
  label: React.ReactNode;
  withComment: boolean;
  form: UseFormReturnType<CommentFormType>;
  btnFor?: 'form' | 'review';
}
export default function AddCommentButtons({
  label,
  withComment,
  // form,
  btnFor = 'review',
}: AddCommentButtonsProps) {
  const { id } = useParams<ProtocolReviewParams>();
  const { isCommentBoxOpen, toggleCommentBox: toggle } = useCommentContext();
  const [role, { can_comment }] = useRole(id, {
    type: btnFor,
  });
  const isSubmitter = role === ROLES.SUBMITTER;
  // const isReviewer = role === ROLES.REVIEWER;

  return (
    <Flex justify="space-between" align="center">
      <Box flex={1}>{label}</Box>
      <Group
        classNames={{
          root:
            'transition-all duration-200 ease-linear' +
            (isCommentBoxOpen ? ' visible' : ' invisible group-hover:visible'),
        }}
      >
        {can_comment && withComment && !isSubmitter && (
          <>
            {/* {isReviewer ? (
              <DecisionField open={open} close={close} form={form} />
            ) : ( */}
            <Button
              variant="outline"
              bg="white"
              size="xs"
              radius="xl"
              color="gray.3"
              c="gray.9"
              leftSection={<CommentIcon height={rem(16)} />}
              onClick={toggle}
            >
              {isCommentBoxOpen ? 'Cancel' : 'Add Comment'}
            </Button>
            {/* )} */}
          </>
        )}
      </Group>
    </Flex>
  );
}
