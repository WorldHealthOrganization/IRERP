import { PROTOCOL_STATUS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import { usePageTotalCommentCount } from '@hooks/comments/usePageTotalCommentCount';
import { Center, Indicator, Paper, Stack } from '@mantine/core';
import { IconMessage } from '@tabler/icons-react';
import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import useProtocolComments from '../../hooks/useProtocolComments';
import useProtocolReviewUtils from '../../hooks/useProtocolReviewUtils';
import AsideCommentComponent from './component/AsideCommentComponent';

export default function ProtocolReviewAside() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const { id: protocolId } = useParams<ProtocolReviewParams>();
  // The message drawer (?messages=) slides over this side; hide the comments tab then
  const [searchParams] = useSearchParams();
  const isMessageDrawerOpen = !!searchParams.get('messages');
  const { status } = useProtocolReviewUtils({ protocolId });
  const [comments] = useProtocolComments(protocolId as ID);
  const commentArray = comments.flatMap((item) => item.comments ?? []);
  const totalCommentCount = commentArray.reduce(
    (total, c) => total + 1 + (c.replies?.length || 0),
    0,
  );

  const {
    commentsQuery: { isLoading: isCommentLoading },
    hasComments,
  } = usePageTotalCommentCount(protocolId as ID);

  useAuthLayout(
    (options) => {
      if (options.navbar && !isOpen && hasComments && !isCommentLoading) {
        options.navbar.width = 330;
      }
    },
    [isOpen, hasComments, isCommentLoading],
  );
  const isProtocolUnderReview = [
    PROTOCOL_STATUS.INITIAL_SCREENING,
    PROTOCOL_STATUS.UNDER_REVIEW,
  ].includes(status);

  if (!isProtocolUnderReview) {
    return;
  }

  if (isMessageDrawerOpen && !isOpen) {
    return null;
  }

  return (
    <>
      {isOpen ? (
        <AsideCommentComponent
          comments={commentArray}
          totalCommentCount={totalCommentCount}
          setIsOpen={setIsOpen}
          isOpen={isOpen}
        />
      ) : (
        <Stack
          pos="fixed"
          top="50%"
          right={0}
          style={{
            transform: 'translateY(-50%)',
            zIndex: 1000,
          }}
        >
          <Paper
            bg="orange.7"
            px="xs"
            py="md"
            radius="md"
            style={{
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              '&:hover': {
                backgroundColor: 'var(--mantine-color-orange-8)',
                paddingRight: '4px',
              },
            }}
            shadow="xl"
            onClick={() => setIsOpen(true)}
          >
            <Center>
              <Indicator
                label={totalCommentCount}
                size={18}
                color="white"
                radius="xl"
                offset={-2}
                styles={{
                  indicator: {
                    color: 'var(--mantine-color-orange-7)',
                    fontWeight: 800,
                    fontSize: '10px',
                    border: '2px solid white',
                  },
                }}
              >
                <IconMessage size={24} color="white" />
              </Indicator>
            </Center>
          </Paper>
        </Stack>
      )}
    </>
  );
}
