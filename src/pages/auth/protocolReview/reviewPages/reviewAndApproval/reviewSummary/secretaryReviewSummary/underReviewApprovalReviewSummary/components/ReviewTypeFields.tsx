import { PROTOCOL_REVIEW_TYPES } from '@/constants/protocols';
import { IResponseError } from '@/interface/api.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import {
  reviewAndRenewalSchema,
  TReviewAndRenewal,
} from '@/validations/protocol/reviewAndRenewal.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { Button, Center, Group } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconCheck } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { t } from '@utils/translation';
import { AxiosError } from 'axios';
import { useLayoutEffect, useMemo } from 'react';

let onSavedHandler: (() => void) | undefined;

function ReviewTypeFields({
  form,
  initialValues,
  onCancel,
  onSaved,
}: PropsWithForm<TReviewAndRenewal> & {
  initialValues?: Partial<TReviewAndRenewal>;
  onCancel?: () => void;
  onSaved?: () => void;
}) {
  const { t } = useTranslation();

  useLayoutEffect(() => {
    onSavedHandler = onSaved;
    if (initialValues) {
      form.setValues({
        ...initialValues,
      });
    }
    return () => {
      onSavedHandler = undefined;
    };
  }, [initialValues, onSaved]);

  const [options, { isLoading }] = useDropdownOptions({
    // @ts-expect-error fix later
    type: form.getValues().review_type,
  });

  const reviewJustificationOptions = useMemo(() => {
    if (isLoading) {
      return options;
    }
    return [...options, { value: 'other', label: 'Other', key: 'null' }];
  }, [isLoading, options]);

  return (
    <>
      <FormElements
        type="segmented"
        w="60%"
        label={t('protocolReview.tabs.review.inputs.selectReviewType.label')}
        value={form.values.review_type}
        data={[
          {
            value: PROTOCOL_REVIEW_TYPES.EXEMPT_FROM_REVIEW,
            label: (
              <Center className="gap-2">
                <Translation tkey="protocolReview.tabs.review.inputs.selectReviewType.options.exemptFromReview" />
                {form.getValues().review_type ===
                  PROTOCOL_REVIEW_TYPES.EXEMPT_FROM_REVIEW && <IconCheck />}
              </Center>
            ),
          },
          {
            value: PROTOCOL_REVIEW_TYPES.EXPEDITED_REVIEW,
            label: (
              <Center className="gap-2">
                <Translation tkey="protocolReview.tabs.review.inputs.selectReviewType.options.expeditedReview" />
                {form.getValues().review_type ===
                  PROTOCOL_REVIEW_TYPES.EXPEDITED_REVIEW && <IconCheck />}
              </Center>
            ),
          },
          {
            value: PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW,
            label: (
              <Center className="gap-2">
                <Translation tkey="protocolReview.tabs.review.inputs.selectReviewType.options.fullboardReview" />
                {form.getValues().review_type ===
                  PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW && <IconCheck />}
              </Center>
            ),
          },
        ]}
        onChange={(v: string) => {
          form.setFieldValue('review_type', v as PROTOCOL_REVIEW_TYPES);
          form.setFieldValue('review_justification', '');
          form.setFieldValue('other_justification', '');
        }}
      />
      <FormElements
        type="select"
        label={t('protocolReview.tabs.review.inputs.justifySelection.label')}
        placeholder={t(
          'protocolReview.tabs.review.inputs.justifySelection.placeholder',
        )}
        loading={isLoading}
        data={reviewJustificationOptions}
        {...form.getInputProps('review_justification')}
      />

      {form.getValues().review_justification === 'other' && (
        <FormElements
          type="textarea"
          rows={2}
          label={t('protocolReview.tabs.review.inputs.reason.label')}
          placeholder={t(
            'protocolReview.tabs.review.inputs.reason.placeholder',
          )}
          {...form.getInputProps('other_justification')}
        />
      )}

      <Group justify="flex-start" gap="md">
        <Button w="fit-content" type="submit" size="sm">
          <Translation
            tkey={
              onCancel
                ? 'protocolReview.tabs.review.tabs.reviewSummary.reviewType.changeButtonLabel'
                : 'protocolReview.tabs.review.btnText'
            }
          />
        </Button>
        {!!onCancel && (
          <Button
            w="fit-content"
            size="sm"
            variant="default"
            fw={500}
            type="button"
            onClick={onCancel}
          >
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.reviewType.cancelButtonLabel" />
          </Button>
        )}
      </Group>
    </>
  );
}

const SelectProtocolReviewTypeForm = withForm<TReviewAndRenewal>({
  url: '',
  containerProps: {
    p: 0,
  },
  initialValues: {
    review_type: PROTOCOL_REVIEW_TYPES.EXEMPT_FROM_REVIEW,
    review_justification: '',
    other_justification: '',
  },
  mode: 'controlled',
  validationSchema: reviewAndRenewalSchema,
  submitButton: { custom: true },
  async customSubmitHandler(data, options) {
    try {
      await cax().post(
        `/protocols/about/${options?.params?.id}/set-review-type/`,
        {
          ...data,
          review_justification:
            !!data?.review_justification &&
            data?.review_justification === 'other'
              ? null
              : data.review_justification,
        },
      );
      await queryClient.refetchQueries({
        queryKey: protocolReViewQueryOptions(options?.params?.id as ID)
          .queryKey,
      });
      showNotification({
        title: t(
          'protocolReview.tabs.review.tabs.reviewSummary.reviewType.savedToast.title',
        ),
        message: t(
          'protocolReview.tabs.review.tabs.reviewSummary.reviewType.savedToast.message',
        ),
        color: 'green',
      });
      onSavedHandler?.();
    } catch (error) {
      if (error instanceof AxiosError) {
        toastError(error.response?.data as IResponseError);
      } else {
        toastError({
          error: 'Something went wrong',
        });
      }
    }
  },
})({ Component: ReviewTypeFields });

export default SelectProtocolReviewTypeForm;
