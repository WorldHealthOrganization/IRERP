import { CommentFormType } from '@/interface/comment.interface';
import FormElements from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import useTranslation from '@hooks/useTranslation';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Flex,
  Group,
  Stack,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';

export default function CommentBox({
  form,
  onSubmitComment,
  onCancelComment,
}: {
  form: UseFormReturnType<CommentFormType>;
  onSubmitComment?: () => void;
  onCancelComment?: () => void;
}) {
  const { t } = useTranslation();
  const { isPureSecretaryRole, isAssistantSecretaryRole, isSubmitterRole } =
    useProtocolReviewUtils({});
  // Comments go to the researcher by default; secretaries can keep one internal.
  const canKeepInternal = isPureSecretaryRole || isAssistantSecretaryRole;
  const isInternal = form.values.is_actionable === false;
  // The submitter's own replies are not flagged, so they get no disclaimer.
  const disclaimerKey = isSubmitterRole
    ? null
    : canKeepInternal
      ? 'comment.disclaimer.secretary'
      : 'comment.disclaimer.member';
  return (
    <Stack gap="xs">
      <Group align="flex-start">
        <Avatar />
        <Box flex={1}>
          <FormElements
            id="comment"
            flex={1}
            size="xs"
            type="textarea"
            minRows={5}
            maxRows={5}
            resize="vertical"
            placeholder={t('comment.placeholder')}
            key={form.key('comment_text')}
            {...form.getInputProps('comment_text')}
          />
          {disclaimerKey && (
            <HelperText helperText={disclaimerKey} size="xs" spacing={4} />
          )}
        </Box>
      </Group>
      <Flex gap="xs" align="center" justify="flex-end">
        {canKeepInternal && (
          <Checkbox
            size="xs"
            mr="auto"
            label="Keep internal (not sent to the researcher)"
            checked={isInternal}
            onChange={(event) => {
              const internal = event.currentTarget.checked;
              form.setFieldValue('is_actionable', !internal);
              form.setFieldValue('visible_to_submitter', !internal);
            }}
          />
        )}
        <Button
          size="xs"
          variant="outline"
          color="red.7"
          type="button"
          onClick={() => {
            form.reset();
            onCancelComment?.();
          }}
        >
          Cancel
        </Button>
        <Button
          size="xs"
          {...(onSubmitComment
            ? {
                onClick: onSubmitComment,
                type: 'button',
              }
            : {
                type: 'submit',
              })}
        >
          Comment
        </Button>
      </Flex>
    </Stack>
  );
}
