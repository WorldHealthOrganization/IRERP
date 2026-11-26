import { IListReponse, IResponseError } from '@/interface/api.interface';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { Button, Flex, rem } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import toastError from '@utils/toastError';
import z from 'zod';
import { postApprovalReviewersOptions } from '../hooks/usePostApprovalReviewers';
import {
  PostApprovalReport,
  PostApprovalReviewer,
} from '../protocolPostApproval.interface';

export default function ReviewerFeedback({
  reportData,
  reviewer,
}: {
  reportData: PostApprovalReport;
  reviewer: PostApprovalReviewer;
}) {
  const form = useForm<{ feedback: string }>({
    initialValues: {
      feedback: '',
    },
    validate: zodResolver(
      z.object({
        feedback: z.string().min(1, 'Please provide your feedback.'),
      }),
    ),
  });

  const reviewerFeedbackMutation = useFetch<
    'post',
    IListReponse<{ feedback: string }>
  >(`/protocols/actionable-report-reviewers/${reviewer.id}/complete/`, 'post', {
    enabled: !!reviewer.id,
  });

  function handleFeedbackSubmit(values: { feedback: string }) {
    try {
      reviewerFeedbackMutation.mutate(values, {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: postApprovalReviewersOptions(
              reportData.id,
              {
                enabled: !!reportData.id && !!reviewer.reviewer.id,
              },
              `reviewer=${reviewer.reviewer.id}`,
            ).queryKey,
          });
        },
      });
    } catch (error) {
      toastError(error as IResponseError);
    }
  }

  return (
    <>
      <Flex
        component="form"
        gap="xs"
        direction="column"
        columnGap={rem(4)}
        w="full"
        justify="flex-end"
        // @ts-expect-error fix later
        onSubmit={form.onSubmit(handleFeedbackSubmit)}
      >
        <FormElements
          type="textarea"
          className="grow"
          resize="vertical"
          placeholder="Give your feedback here..."
          minRows={1}
          {...form.getInputProps('feedback')}
        />
        <Flex justify="flex-end">
          <Button size="sm" type="submit" w="fit-content">
            Send
          </Button>
        </Flex>
      </Flex>
    </>
  );
}
