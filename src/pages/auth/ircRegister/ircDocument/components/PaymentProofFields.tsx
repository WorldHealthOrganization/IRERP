import {
  updateFollowUpError,
  updatePendingField,
} from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { IrcDocument, ircDocumentSchema } from '@/validations/irc.validation';
import { followUpPaidAmountSchema } from '@/validations/ircFields.validation';
import { TPlatformConfiguration } from '@/validations/platform.validation';
import { TFormElementsOf } from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import { Box, rem, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { ZodSchema } from 'zod';
import FormGeneratorWithIrcEditWrapper from '../../components/FormGeneratorWithIrcEditWrapper';
import IrcFormElements from '../../components/IrcFormElements';

export default function PaymentProofFields({
  form,
  settings,
}: {
  form: UseFormReturnType<IrcDocument>;
  settings: TPlatformConfiguration;
}) {
  const dispatch = useDispatch();
  const followUps = useSelector((state: RootState) => state.followup);
  const paymentProofFollowUp = followUps?.followUps?.find(
    (f) => f.is_section && f.section === 'payment_proof',
  );

  const paidAmountFollowup = followUps.pendingFields?.find(
    (followUp) => followUp?.field_name === 'paid_amount',
  );
  const currencyFollowup = followUps?.pendingFields?.find(
    (followUp) => followUp?.field_name === 'currency',
  );
  const paidAmount =
    (paidAmountFollowup?.updated_value?.['paid_amount']
      ? paidAmountFollowup?.updated_value?.['paid_amount']
      : paidAmountFollowup?.form_value?.['paid_amount']) || 0;

  const currency =
    (currencyFollowup?.updated_value?.['currency']
      ? currencyFollowup?.updated_value?.['currency']
      : currencyFollowup?.form_value?.['currency']) || 'NPR';

  const fixedPaidAmountField = followUps?.alreadyFixedFields?.find(
    (followUp) => followUp?.field_name === 'paid_amount',
  );
  const currencyFollowupField = followUps?.alreadyFixedFields?.find(
    (followUp) => followUp?.field_name === 'currency',
  );
  const fixedPaidAmount =
    (fixedPaidAmountField?.updated_value?.['paid_amount']
      ? fixedPaidAmountField?.updated_value?.['paid_amount']
      : fixedPaidAmountField?.form_value?.['paid_amount']) || 0;

  const fixedCurrency =
    (currencyFollowupField?.updated_value?.['currency']
      ? currencyFollowupField?.updated_value?.['currency']
      : currencyFollowupField?.form_value?.['currency']) || 'NPR';

  return (
    <>
      <FormGeneratorWithIrcEditWrapper isSection sectionName="payment_proof">
        <Stack
          gap={rem(8)}
          style={{
            overflow: 'hidden',
          }}
        >
          <IrcFormElements
            section="payment_proof"
            elementProps={
              {
                id: 'payment_proof',
                type: 'file',
                label: (
                  <Translation tkey="ircRegisterDocument.step.payment_proof.label" />
                ),
                uploadPlaceholder: 'IMAGE, PDF, DOCX.',
                DropzoneProps: {
                  multiple: false,
                  accept: {
                    'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
                    'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                    'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                    // 'video/*': [...___ACCEPTED_VIDEO_EXTENSIONS__],
                  },
                },
                buttonContent: (
                  <Translation tkey="ircRegisterDocument.step.payment_proof.button" />
                ),
                description: (
                  <>
                    <Translation
                      tkey="ircRegisterDocument.step.payment_proof.description"
                      options={{
                        IRC: settings?.erc_name || 'IRC',
                      }}
                    />
                    <HelperText helperText="Upload clear photos to help reviewers verify the workspace without a site visit." />
                  </>
                ),
                ...form.getInputProps('payment_proof'),
              } as TFormElementsOf<'file'>
            }
            validationSchema={
              (
                ircDocumentSchema(useParams()).shape as unknown as Record<
                  string,
                  ZodSchema<unknown>
                >
              )['payment_proof']
            }
          />
          <Box>
            <IrcFormElements
              section="payment_proof"
              elementProps={{
                id: 'paid_amount',
                type: 'currency',
                label: 'Paid Amount',
                placeholder: 'e.g., 500,000',
                manualControls: {
                  value: () => `${currency}_${paidAmount}`,
                  onChange: (_, value) => {
                    const [currency, amount] = (value as string).split('_');
                    dispatch(
                      updateFollowUpError({
                        id: paymentProofFollowUp?.id,
                        errors: {
                          paid_amount: null,
                        },
                      }),
                    );
                    dispatch(
                      updatePendingField({
                        ...paidAmountFollowup,
                        updated_value: {
                          paid_amount: amount,
                        },
                        form_value: {
                          paid_amount: amount,
                        },
                        error: null,
                      }),
                    );
                    dispatch(
                      updatePendingField({
                        ...currencyFollowup,
                        updated_value: {
                          currency,
                        },
                        form_value: {
                          currency,
                        },
                      }),
                    );
                  },
                },
                fixedFollowUpControl: {
                  value: () => `${fixedCurrency}_${fixedPaidAmount}`,
                },
                ...form.getInputProps('paid_amount'),
              }}
              validationSchema={followUpPaidAmountSchema}
            />
            <HelperText helperText="Provide the total amount paid to the IRC" />
          </Box>
        </Stack>
      </FormGeneratorWithIrcEditWrapper>
    </>
  );
}
