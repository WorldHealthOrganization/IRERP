import { initialIrcFormState } from '@/redux/initialStates';
import { setIrcProfileForm } from '@/redux/slices/ircForm.slice';
import { RootState } from '@/redux/store';
import {
  InstitutionalProfile,
  institutionalProfileSchema,
} from '@/validations/irc.validation';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { Divider, rem, Stack, Text, Title } from '@mantine/core';
import Footer from '@pages/auth/ircRegister/Footer';
import { deepCopy } from '@utils/objectUtils';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { submitHandler } from '../utils/ircProfile.utils';
import { PostApproval } from './components/PostApproval';
import InstitutionDetails from './institutionDetails';
import IrcLetterUpload from './ircLetterUpload';

export const IrcProfileFields = ({
  form,
}: PropsWithForm<InstitutionalProfile>) => {
  const { settings } = usePlatformSettings();

  const { type } = useParams();
  const { ircProfileForm, isLoading: ircFormLoading } = useSelector(
    (state: RootState) => state.ircForm,
  );

  useEffect(() => {
    if (!ircFormLoading && ircProfileForm) {
      form.setValues(ircProfileForm);
      form.resetDirty(ircProfileForm);
    }
  }, [ircFormLoading]);

  const postApprovalEdit = type === 'update' || type === 'renew';

  return (
    <>
      <Stack gap={rem(0)}>
        <Title order={5}>
          <Translation tkey="completeIrcRegister.title" />
        </Title>
        <Text c="dimmed" fz="body_s" data-testid="irc-description-container">
          <Translation
            tkey="completeIrcRegister.description"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        </Text>

        <Divider my={rem(26)} />

        {postApprovalEdit ? <PostApproval /> : <IrcLetterUpload form={form} />}
        <InstitutionDetails form={form} />

        <Footer />
      </Stack>
    </>
  );
};

const IrcProfileForms = withForm<InstitutionalProfile>({
  url: '',
  mode: 'controlled',
  name: 'ircProfileForm',
  initialValues: deepCopy(initialIrcFormState.ircProfileForm),
  onValuesChange: (values, _, dispatch) => {
    dispatch(setIrcProfileForm(values));
  },
  validationSchema: ({ params }) => institutionalProfileSchema({ params }),
  submitButton: {
    custom: true,
  },
  customSubmitHandler: submitHandler,
})({ Component: IrcProfileFields });

export default IrcProfileForms;
