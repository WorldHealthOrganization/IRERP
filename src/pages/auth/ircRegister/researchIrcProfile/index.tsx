import { IRC } from '@/interface/irc.interface';
import { initialIrcFormState } from '@/redux/initialStates';
import { setIrcResearchProfileForm } from '@/redux/slices/ircForm.slice';
import { RootState } from '@/redux/store';
import { ircResearch, ircResearchSchema } from '@/validations/irc.validation';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { Divider, rem, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { deepCopy } from '@utils/objectUtils';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import AuthFooter from '../Footer';
import formNavigator from '../utils/formNavigator';
import { transformResearchProfileData } from '../utils/ircResearchProfile.utils';
import { refetchIrcAndUpdateReduxStore } from '../utils/utils';
import IrcResearchEngage from './ircResearchEngage';
import IrcResearchFaculty from './ircResearchFaculty';
import ResearchActivity from './researchActivity';
import ResearchConducted from './researchConducted';

const IrcResearchFields = ({ form }: PropsWithForm<ircResearch>) => {
  const navigate = useNavigate();
  const { settings } = useAppSettings('irc_approval');
  const platformSettings = usePlatformSettings();
  const { type } = useParams();
  const { draftIrcData, pendingApprovalIrc, myActiveIrc } = useSelector(
    (state: RootState) => state.irc,
  );
  const { ircResearchProfileForm } = useSelector(
    (state: RootState) => state.ircForm,
  );
  const isPostApproval = type === 'update' || type === 'renew';
  const irc = isPostApproval ? myActiveIrc : draftIrcData || pendingApprovalIrc;

  useEffect(() => {
    if (ircResearchProfileForm) {
      form.setValues(ircResearchProfileForm);
      form.resetDirty(ircResearchProfileForm);
    }

    if (settings?.min_research_required !== undefined) {
      form.setFieldValue(
        'minimum_researcher_number',
        settings.min_research_required as number,
      );
    }
  }, [settings?.min_research_required]);

  useEffect(() => {
    form.setFieldValue('dynamic_irc', platformSettings?.settings?.erc_name);
  }, [platformSettings?.settings?.erc_name]);

  useEffect(() => {
    if (!irc?.id || !irc?.institution?.id) {
      navigate(`/irc/${type}/institutional-profile`);
      notifications.show({
        id: 'select-institution',
        title: 'Institution',
        message: 'Please select institution first!',
        color: 'red',
      });
    }
  }, [navigate, irc?.id]);

  useEffect(() => {
    if (form.getValues().has_engaged_in_research === 'false') {
      form.setValues({
        ...deepCopy(initialIrcFormState.ircResearchProfileForm),
        has_engaged_in_research: 'false',
        irc: irc?.id,
      });
    }
    if (form.getValues().is_teaching_facility === false) {
      form.setValues({
        student_research_project: null,
      });
    }
  }, [
    irc?.id,
    form.getValues().has_engaged_in_research,
    form.getValues().is_teaching_facility,
  ]);

  return (
    <>
      <Stack gap={rem(0)}>
        <Title order={5}>
          <Translation tkey="completeIrcRegister.steps.researchProfile.title" />
        </Title>
        <Text c="dimmed" fz="body_s">
          <Translation tkey="completeIrcRegister.steps.researchProfile.description" />
        </Text>
        <Divider my={rem(26)} />
        <IrcResearchEngage form={form} mode="create" />
        {form.getValues().has_engaged_in_research === 'true' && (
          <>
            <IrcResearchFaculty form={form} mode="create" />
            <ResearchActivity form={form} mode="create" irc={irc as IRC} />
            <ResearchConducted form={form} mode="create" />
          </>
        )}
      </Stack>
      <AuthFooter />
    </>
  );
};

const IrcResearchForm = withForm<ircResearch>({
  url: '/institution/research-overview',
  mode: 'controlled',
  name: 'ircResearchProfileForm',
  initialValues: deepCopy(initialIrcFormState.ircResearchProfileForm),
  onValuesChange: (values, _, dispatch) => {
    dispatch(setIrcResearchProfileForm(values as ircResearch));
  },
  validationSchema: ({ params }) => ircResearchSchema(params),
  submitButton: {
    custom: true,
  },
  transformData: transformResearchProfileData,
  postSubmissionOptions: {
    onSuccess(data, { navigate, params, searchParams, dispatch }) {
      refetchIrcAndUpdateReduxStore({ ircId: data?.data?.irc as ID, dispatch });
      formNavigator(navigate, {
        searchParams,
        type: params.type,
        nextStep: 'irc-membership',
        ircId: data?.data?.irc as ID,
      });
    },
  },
})({ Component: IrcResearchFields });
export { IrcResearchFields };
export default IrcResearchForm;
