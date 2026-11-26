import {
  institutionalProfileSchema,
  type InstitutionalProfile,
} from '@/validations/irc.validation';
import { ircRegistrationDocumentSchema } from '@/validations/ircFields.validation';
import { TFormElementsOf } from '@components/Form/Elements';
import { type PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { rem, Stack, Text } from '@mantine/core';
import { useParams, useSearchParams } from 'react-router-dom';
import IrcFormElements from '../components/IrcFormElements';
import AuthorityLetterSampleDownload from './components/AuthorityLetterSampleDownload';

const IrcLetterUpload = ({ form }: PropsWithForm<InstitutionalProfile>) => {
  // Read once at the top: hooks must not be called conditionally in JSX
  const params = useParams();
  const { type } = params;
  const { settings } = usePlatformSettings();
  const [searchParams] = useSearchParams();
  return (
    <Stack gap={rem(0)} data-testid="irc-letter-upload">
      {(type === 'onboard' ||
        (type === 'edit' &&
          (searchParams.get('field') === 'irc_registration_document' ||
            !form.getValues().is_new_irc))) && (
        <>
          <Text fz="body_m" fw={600} mb={rem(8)}>
            Proof of Registration
          </Text>

          <IrcFormElements
            elementProps={
              {
                id: 'irc_registration_document',
                type: 'file',
                label: 'Proof of Registration',
                DropzoneProps: {
                  accept: {
                    'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                    'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                  },
                },
                buttonContent: 'Upload Letter',
                description: (
                  <>
                    Upload a document that verifies your institution
                    registration status.
                    <br />
                    This ensures your institution is eligible for{' '}
                    {settings?.erc_name} onboarding.
                  </>
                ),
                required: true,
                mb: rem(22),
                ...form.getInputProps('irc_registration_document'),
              } as TFormElementsOf<'file'>
            }
            validationSchema={ircRegistrationDocumentSchema({
              params,
              isOnboarding: !form.getValues().is_new_irc,
            })}
          />
        </>
      )}

      <Text fz="body_m" fw={600} mb={rem(8)}>
        Authority Letter Upload
      </Text>
      <AuthorityLetterSampleDownload />
      <IrcFormElements
        elementProps={
          {
            id: 'authority_letter',
            type: 'file',
            buttonContent: 'Upload Letter',
            DropzoneProps: {
              accept: {
                'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
              },
            },
            required: true,
            label: 'Upload Authority Letter',
            description: `Attach a signed letter from your institution’s head authorizing the onboarding of this ${settings?.erc_name}.`,
            mb: rem(22),
            ...form.getInputProps('authority_letter'),
          } as TFormElementsOf<'file'>
        }
        validationSchema={
          institutionalProfileSchema({ params }).shape.authority_letter
        }
      />
    </Stack>
  );
};

export default IrcLetterUpload;
