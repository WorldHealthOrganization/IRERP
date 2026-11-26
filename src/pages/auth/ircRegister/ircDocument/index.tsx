import { initialIrcFormState } from '@/redux/initialStates';
import { setIrcSupportingDocumentsForm } from '@/redux/slices/ircForm.slice';
import { type RootState } from '@/redux/store';
import {
  type IrcDocument,
  ircDocumentSchema,
} from '@/validations/irc.validation';
import { followUpCommitmentletterSchema } from '@/validations/ircFields.validation';
import { TFormElementProps, TFormElementsOf } from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { type PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import {
  Divider,
  Paper,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { deepCopy } from '@utils/objectUtils';
import { UploadResponse } from '@utils/uploadFile';
import { ReactElement, ReactNode, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { ZodSchema } from 'zod';
import IrcFormElements from '../components/IrcFormElements';
import Footer from '../Footer';
import {
  ircSupportingDocumentsSubmitHandler,
  transformSupportingDocumentData,
  transformSupportingDocumentEditData,
} from '../utils/ircSupportingDocumentsForm.utils';
import PaymentProofFields from './components/PaymentProofFields';
import PostApproval from './components/PostApproval';
import RenewFields from './components/RenewFields';

type DocumentInputType = {
  id: string;
  label: ReactNode | string;
  button_content: ReactElement | string;
  desc: ReactNode | string;
  type?: keyof TFormElementProps;
  placeholder?: string;
  helperText?: string;
};

function IrcRegisterDocumentsFields({ form }: PropsWithForm<IrcDocument>) {
  const navigate = useNavigate();
  // Read once at the top: hooks must not be called inside .map()
  const params = useParams();
  const { type } = params;
  const theme = useMantineTheme();
  const { settings } = useAppSettings('irc_approval');
  const platformSettings = usePlatformSettings();

  const { myIrc, myActiveIrc, loading } = useSelector(
    (state: RootState) => state.irc,
  );
  const { ircSupportingDocumentsForm, isLoading } = useSelector(
    (state: RootState) => state.ircForm,
  );
  const currentRenewal = useSelector(
    (state: RootState) => state.renewal.currentRenewal,
  );

  const irc = ['update', 'renew'].includes(type as string)
    ? myActiveIrc
    : myIrc;

  useEffect(() => {
    form.setFieldValue(
      'current_form_type',
      irc?.under_renewal ? 'renewal' : irc?.is_new_irc ? 'register' : 'onboard',
    );
  }, [irc]);

  useEffect(() => {
    if (!irc?.id) navigate(`/irc/${type}/institutional-profile`);
  }, [navigate, irc?.id]);

  useEffect(() => {
    if (!isLoading && !loading && ircSupportingDocumentsForm) {
      form.setValues(
        deepCopy({
          ...ircSupportingDocumentsForm,
          current_form_type: irc?.under_renewal
            ? 'renewal'
            : irc?.is_new_irc
              ? 'register'
              : 'onboard',
          submission_notes:
            form.values.submission_notes ||
            ircSupportingDocumentsForm.submission_notes,
        }),
      );
      form.resetDirty(deepCopy(ircSupportingDocumentsForm));
    }
  }, [isLoading, loading]);

  const documentFields: DocumentInputType[] = [
    {
      id: 'office_photos',
      label: (
        <Translation
          tkey="ircRegisterDocument.step.office_photos.label"
          options={{
            IRC: platformSettings?.settings?.erc_name || 'IRC',
          }}
        />
      ),
      helperText:
        'Upload clear photos to help reviewers verify the workspace without a site visit.',
      button_content: (
        <Translation tkey="ircRegisterDocument.step.office_photos.button" />
      ),
      desc: (
        <Translation
          tkey="ircRegisterDocument.step.office_photos.description"
          options={{
            IRC: platformSettings?.settings?.erc_name || 'IRC',
          }}
        />
      ),
    },
    {
      id: 'meeting_room_photos',
      label: (
        <Translation
          tkey="ircRegisterDocument.step.meeting_room_photos.label"
          options={{
            IRC: platformSettings?.settings?.erc_name || 'IRC',
          }}
        />
      ),
      helperText:
        'Upload clear to help reviewers verify the workspace without a site visit.',
      button_content: (
        <Translation tkey="ircRegisterDocument.step.meeting_room_photos.button" />
      ),
      desc: (
        <Translation
          tkey="ircRegisterDocument.step.meeting_room_photos.description"
          options={{
            IRC: platformSettings?.settings?.erc_name || 'IRC',
          }}
        />
      ),
    },
    {
      id: 'storage_facility_photos',
      label: (
        <Translation
          tkey="ircRegisterDocument.step.storage_facility_photos.label"
          options={{
            IRC: platformSettings?.settings?.erc_name || 'IRC',
          }}
        />
      ),
      helperText:
        'Upload clear photos to help reviewers verify the workspace without a site visit.',
      button_content: (
        <Translation tkey="ircRegisterDocument.step.storage_facility_photos.button" />
      ),
      desc: (
        <Translation
          tkey="ircRegisterDocument.step.storage_facility_photos.description"
          options={{
            IRC: platformSettings?.settings?.erc_name || 'IRC',
          }}
        />
      ),
    },
  ];

  const showPaymentProofField: boolean = useMemo(
    () =>
      !['onboard', 'renew', 'update'].includes(type as string) &&
      ((type === 'register' && !!settings?.irc_require_payment_proof) ||
        (type === 'edit' &&
          !currentRenewal &&
          !!irc?.is_new_irc &&
          !!(
            (form.getValues()?.payment_proof as UploadResponse[])?.length > 0 ||
            (form.getValues()?.payment_proof as UploadResponse)?.file ||
            !!settings?.irc_require_payment_proof
          ))),
    [
      type,
      form.getValues()?.payment_proof,
      settings?.irc_require_payment_proof,
    ],
  );

  return (
    <>
      <Stack gap={rem(0)}>
        <Title order={5}>
          <Translation tkey="ircRegisterDocument.title" />
        </Title>
        <Text fz="body_s" c="dimmed">
          <Translation
            tkey="ircRegisterDocument.description"
            options={{
              IRC: platformSettings?.settings?.erc_name || 'IRC',
            }}
          />
        </Text>
        <Divider my={rem(26)} data-testid="documents-divider" />
        <Stack gap={'sm'}>
          {!currentRenewal ? (
            type === 'update' ? (
              <PostApproval />
            ) : (
              <IrcFormElements
                elementProps={
                  {
                    id: 'commitment_letter',
                    label: (
                      <Translation tkey="ircRegisterDocument.step.commitment_letter.label" />
                    ),
                    type: 'file',
                    DropzoneProps: {
                      multiple: false,
                      accept: {
                        'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                        'application/msword':
                          ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                      },
                    },
                    buttonContent: (
                      <Translation tkey="ircRegisterDocument.step.commitment_letter.button" />
                    ),
                    description: (
                      <Translation
                        tkey="ircRegisterDocument.step.commitment_letter.description"
                        options={{
                          IRC: platformSettings?.settings?.erc_name || 'IRC',
                        }}
                      />
                    ),
                    required: true,
                    ...form.getInputProps('commitment_letter'),
                  } as TFormElementsOf<'file'>
                }
                validationSchema={followUpCommitmentletterSchema}
              />
            )
          ) : (
            <RenewFields form={form} />
          )}

          {/* Payment proof fields*/}
          {showPaymentProofField && (
            <PaymentProofFields
              form={form}
              settings={platformSettings?.settings}
            />
          )}

          {documentFields.map((field, index) => (
            <Paper key={index} radius={theme.radius.xl}>
              <IrcFormElements
                elementProps={
                  {
                    id: field.id,
                    type: 'file',
                    label: field.label,
                    required: true,
                    uploadPlaceholder: 'IMAGE.',
                    DropzoneProps: {
                      multiple: true,
                      accept: {
                        'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
                        // 'video/*': [...___ACCEPTED_VIDEO_EXTENSIONS__],
                      },
                    },
                    buttonContent: field.button_content,
                    description: (
                      <>
                        {field.desc}
                        <HelperText helperText={field.helperText} />
                      </>
                    ),
                    ...form.getInputProps(field.id),
                  } as TFormElementsOf<'file'>
                }
                validationSchema={
                  (
                    ircDocumentSchema(params).shape as unknown as Record<
                      string,
                      ZodSchema<unknown>
                    >
                  )[field.id as keyof ReturnType<typeof ircDocumentSchema>]
                }
              />
            </Paper>
          ))}

          {/* Submission Note Fields */}
          <Stack gap="xs">
            <IrcFormElements
              elementProps={
                {
                  id: 'submission_notes',
                  type: 'textarea',
                  minRows: 1,
                  label: (
                    <Translation tkey="ircRegisterDocument.step.submission_notes.label" />
                  ),
                  description: (
                    <Text c="black" fz="caption_l" fw={500}>
                      <Translation
                        tkey="ircRegisterDocument.step.submission_notes.description"
                        // @ts-expect-error ts(2769)
                        components={{
                          Text: (
                            <Text
                              component="span"
                              c="dimmed"
                              fw={500}
                              fz="caption_l"
                            />
                          ),
                        }}
                      />
                    </Text>
                  ),

                  placeholder:
                    'E.g., Request expedited processing due to urgent timelines',
                  labelProps: {
                    style: {
                      fontSize: theme.fontSizes.body_m,
                    },
                  },
                  ...form.getInputProps('submission_notes'),
                } as TFormElementsOf<'textarea'>
              }
            />
            <HelperText
              helperText={
                <Translation
                  tkey="ircDocument.helperText"
                  options={{
                    IRC: platformSettings?.settings?.erc_name || 'IRC',
                  }}
                />
              }
            />
          </Stack>
        </Stack>
        <Footer />
      </Stack>
    </>
  );
}

const SupportingDocumentsForm = withForm<IrcDocument>({
  url: '/irc/supporting-documents',
  name: 'ircSupportingDocumentsForm',
  mode: 'controlled',
  initialValues: deepCopy(initialIrcFormState.ircSupportingDocumentsForm),
  onValuesChange: (values, _, dispatch) => {
    dispatch(setIrcSupportingDocumentsForm(values));
  },
  validationSchema: ({ params }) => ircDocumentSchema(params),
  submitButton: {
    custom: true,
  },
  transformEditData: transformSupportingDocumentEditData,
  transformData: transformSupportingDocumentData,
  customSubmitHandler: ircSupportingDocumentsSubmitHandler,
})({ Component: IrcRegisterDocumentsFields });

export default SupportingDocumentsForm;
