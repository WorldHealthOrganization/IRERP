import { Spoiler, SpoilerProps, Text } from '@mantine/core';
import { getRoleDisplayLabel } from '@utils/irc.utils';

export default function FollowUpReviewComment({
  content,
  role,
  containerProps,
}: {
  content: string;
  role: 'super_admin' | 'irc_admin';
  containerProps?: SpoilerProps;
}) {
  return (
    <Spoiler
      maxHeight={100}
      showLabel={
        <Text fz="xs" fw={400}>
          Show more...
        </Text>
      }
      hideLabel={
        <Text fz="xs" fw={400}>
          Hide
        </Text>
      }
      fw={400}
      fz="body_s"
      c="gray"
      w="100%"
      miw={0}
      style={{
        whiteSpace: 'normal',
        wordBreak: 'break-word',
        overflowWrap: 'break-word',
      }}
      {...containerProps}
    >
      <Text c="gray.9" component="span" fw={500}>
        {`[${getRoleDisplayLabel(role)}]`}
      </Text>
      {` "${content}"`}
    </Spoiler>
  );
}
