import { useDisclosure } from '@mantine/hooks';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useState,
} from 'react';

interface CommentContextType {
  isCommentsOpen: boolean;
  toggleComments: () => void;
  openComments: () => void;
  isCommentBoxOpen: boolean;
  toggleCommentBox: () => void;
  openCommentBox: () => void;
  closeCommentBox: () => void;
  // The comment whose reply box is open (replies belong to a comment, not a field)
  replyingToId: ID | null;
  toggleReplyBox: (commentId: ID) => void;
  openReplyBox: (commentId: ID) => void;
  closeReplyBox: () => void;
}

const CommentContext = createContext<CommentContextType>({
  isCommentsOpen: false,
  toggleComments: () => {},
  openComments: () => {},
  isCommentBoxOpen: false,
  toggleCommentBox: () => {},
  openCommentBox: () => {},
  closeCommentBox: () => {},
  replyingToId: null,
  toggleReplyBox: () => {},
  openReplyBox: () => {},
  closeReplyBox: () => {},
});

export function useCommentContext(): CommentContextType {
  return useContext(CommentContext);
}

export default function CommentProvider(props: PropsWithChildren) {
  const [isCommentsOpen, { toggle: toggleComments, open: openComments }] =
    useDisclosure(false);
  const [
    isCommentBoxOpen,
    { toggle: toggleCommentBox, open: openCommentBox, close: closeCommentBox },
  ] = useDisclosure(false);
  const [replyingToId, setReplyingToId] = useState<ID | null>(null);
  const toggleReplyBox = useCallback(
    (commentId: ID) =>
      setReplyingToId((current) => (current === commentId ? null : commentId)),
    [],
  );
  const openReplyBox = useCallback(
    (commentId: ID) => setReplyingToId(commentId),
    [],
  );
  const closeReplyBox = useCallback(() => setReplyingToId(null), []);
  return (
    <CommentContext.Provider
      value={{
        isCommentsOpen,
        toggleComments,
        openComments,
        isCommentBoxOpen,
        toggleCommentBox,
        openCommentBox,
        closeCommentBox,
        replyingToId,
        toggleReplyBox,
        openReplyBox,
        closeReplyBox,
      }}
    >
      {props.children}
    </CommentContext.Provider>
  );
}
