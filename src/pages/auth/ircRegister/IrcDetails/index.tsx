import { IListReponse } from '@/interface/api.interface';
import type { IRC } from '@/interface/irc.interface';
import { initialIrcFormState } from '@/redux/initialStates';
import {
  setIrcDetailsForm,
  setIrcFormLoading,
} from '@/redux/slices/ircForm.slice';
import { RootState } from '@/redux/store';
import {
  type IrcDetailsType,
  ircDetailSchema,
} from '@/validations/irc.validation';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import type { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import cax from '@libs/cax';
import { Divider, rem, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import Footer from '@pages/auth/ircRegister/Footer';
import { deepCopy } from '@utils/objectUtils';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  extractIrcDetails,
  ircDetailsSubmitHandler,
} from '../utils/ircDetails.utils';
import { PostApproval } from './components/PostApproval';
import ResearchScope from './components/researchScope';
import IrcAccreationDetails from './ircAccreditationDetails';
import IrcAddressDetails from './ircAddressDetails';
import IrcCommiteeType from './ircCommiteeType';
import IrcDetails from './ircDetails';
import IrcHeadInstitute from './ircHeadInstitute';
import IrcJurisdictionScope from './ircJurisdictionScope';

const IrcDetailsFields = ({ form }: PropsWithForm<IrcDetailsType>) => {
  const { settings } = usePlatformSettings();
  const navigate = useNavigate();
  const { type } = useParams();
  const dispatch = useDispatch();
  const { myIrc, myActiveIrc, loading } = useSelector(
    (state: RootState) => state.irc,
  );
  const { ircDetailsForm, isLoading: isIrcFormLoading } = useSelector(
    (state: RootState) => state.ircForm,
  );
  const isPostApproval = type === 'update' || type === 'renew';
  const irc = isPostApproval ? myActiveIrc : myIrc;

  useEffect(() => {
    if (!loading && (!irc?.id || !irc?.institution?.id)) {
      navigate(`/irc/${type}/institutional-profile`);
      notifications.show({
        id: 'select-institution',
        title: 'Institution',
        message: 'Please select institution first!',
        color: 'red',
      });
    }
  }, [navigate, irc?.id, loading]);

  const ircInstitute = irc?.institution?.id;

  const existingIrcsOfThisInstitute = useFetch<'get', IListReponse<IRC>>(
    `/irc/?institution=${ircInstitute}&is_draft=false&status=active`,
    'get',
    {
      enabled: !!ircInstitute,
    },
  );

  const pendingAndActiveIrcs = useFetch<'get', IListReponse<IRC>>(
    `/irc/`,
    'get',
    {},
    `limit=all&is_draft=false&status=active,pending_approval`,
  );

  useEffect(() => {
    if (!loading && !isIrcFormLoading && ircDetailsForm) {
      form.setValues(deepCopy(ircDetailsForm));
      form.resetDirty(deepCopy(ircDetailsForm));
    }
  }, [isIrcFormLoading, loading]);

  useEffect(() => {
    if (form.getValues().juridiction_scope === 'institution') {
      form.setValues({
        juridiction_department_name: '',
        juridiction_department_url: '',
      });
    }
  }, [form.getValues().juridiction_scope]);

  useEffect(() => {
    if (!form.getValues().institution) {
      if (irc && irc.institution && irc.institution?.id) {
        dispatch(setIrcFormLoading(true));
        cax()
          .get(`/institutions/${irc.institution?.id}/`)
          .then((res) => {
            const ircDetailsData = extractIrcDetails(irc, res?.data?.data);
            if (ircDetailsData) {
              dispatch(setIrcDetailsForm(ircDetailsData));
            }
          })
          .finally(() => {
            dispatch(setIrcFormLoading(false));
          });
      }
    }
  }, [loading, irc?.institution?.id]);

  return (
    <>
      <Stack gap={rem(0)}>
        <Title order={5}>
          <Translation
            tkey="completeIrcRegister.steps.ircDetails.title"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        </Title>
        <Text fz="body_s" c="dimmed">
          <Translation
            tkey="completeIrcRegister.steps.ircDetails.description"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        </Text>

        <Divider my={rem(26)} />
        {isPostApproval ? (
          <PostApproval />
        ) : (
          <IrcJurisdictionScope
            mode="create"
            form={form}
            existingIrcsOfThisInstitute={
              (existingIrcsOfThisInstitute?.data as IListReponse<IRC>)?.data
                ?.results || []
            }
          />
        )}
        <ResearchScope form={form} mode="create" />

        {!isPostApproval && (
          <>
            <IrcDetails
              form={form}
              irc={irc as IRC}
              mode="create"
              pendingAndActiveIrcs={
                pendingAndActiveIrcs?.data?.data?.results || []
              }
            />
            <IrcCommiteeType form={form} mode="create" />
          </>
        )}
        {(type === 'onboard' ||
          (!irc?.is_new_irc &&
            (type === 'update' || type === 'renew' || type === 'edit'))) && (
          <IrcAccreationDetails form={form} mode="create" />
        )}
        <IrcAddressDetails form={form} mode="create" />
        <IrcHeadInstitute form={form} mode="create" irc={irc as IRC} />
        <Footer />
      </Stack>
    </>
  );
};

const IrcDetailsForm = withForm<IrcDetailsType>({
  url: '/',
  mode: 'controlled',
  name: 'ircDetailsForm',
  initialValues: deepCopy(initialIrcFormState.ircDetailsForm),
  onValuesChange(values, prev, dispatch) {
    if (
      !prev.is_accredited &&
      values.is_accredited &&
      values.accrediations?.length === 0
    ) {
      values.accrediations.push({
        accrediting_agency: '',
        year: '',
      });
    }
    if (!values.is_accredited && prev.is_accredited) {
      values.accrediations = [];
    }
    dispatch(setIrcDetailsForm(values));
    return values;
  },
  validationSchema: ircDetailSchema,
  submitButton: {
    custom: true,
  },
  customSubmitHandler: ircDetailsSubmitHandler,
})({ Component: IrcDetailsFields });

export default IrcDetailsForm;
