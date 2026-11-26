import { IResponse } from '@/interface/api.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import { RootState } from '@/redux/store';
import { Institution } from '@/validations/institution.validation';
import useFetch from '@hooks/useFetch';
import { Container, rem, useMantineTheme } from '@mantine/core';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import useRenewals from '../ircReview/hooks/useRenewals';
import IRCForm from './components/IrcForm';
import { useFollowUps } from './hooks/useFollowUps';
import useMyIrcForm from './hooks/useMyIRCForm';
import IRCFormHeader from './IRCFormHeader';
import IRCSidebar from './Sidebar';
import { initializeIrcFormState } from './utils/utils';

export default function IRCProfileConsumer() {
  const { type } = useParams();
  const theme = useMantineTheme();
  const dispatch = useDispatch();
  const { step } = useParams();
  const containerProps = {
    bg: 'white',
    pt: rem(32),
    style: { borderRadius: theme.radius.xl },
    size: window.location.pathname.includes('/irc-membership') ? 'md' : 'sm',
  };

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) {
      appshellOption.navbar.width = 350;
    }
    if (appshellOption.footer) {
      appshellOption.footer.height = 80;
    }
    appshellOption.padding = 'xl';
  });
  const irc = useMyIrcForm();
  const { loading } = useSelector((state: RootState) => state.irc);

  const isIrcFormLoading = useSelector(
    (state: RootState) => state.ircForm.isLoading,
  );

  const { loading: isRenewalLoading, currentRenewal } = useSelector(
    (state: RootState) => state.renewal,
  );

  useRenewals({ ircId: irc?.id as ID });

  const institution = useFetch<'get', IResponse<Institution>>(
    `/institutions/${irc?.institution?.id}`,
    'get',
    {
      enabled: !!irc?.institution?.id,
    },
  );

  const isInitializationPending = useMemo(
    () => loading || isRenewalLoading || institution?.isLoading || !irc?.id,
    [isRenewalLoading, loading, institution?.isLoading],
  );

  useEffect(() => {
    const init = async () => {
      if (!isInitializationPending) {
        await initializeIrcFormState({
          irc,
          institution: institution?.data?.data as Institution,
          currentRenewal,
          dispatch,
        });
      }
    };
    init();
  }, [dispatch, irc, institution?.data, isInitializationPending]);

  const preventRefresh = (e: BeforeUnloadEvent) => {
    e.preventDefault();
  };

  useEffect(() => {
    window.addEventListener('beforeunload', preventRefresh);
    return () => {
      window.removeEventListener('beforeunload', preventRefresh);
    };
  }, []);

  const formLoadings =
    loading || isIrcFormLoading || institution.isLoading || isRenewalLoading;

  const { loading: followUpLoading } = useSelector(
    (state: RootState) => state.irc,
  );
  useFollowUps({
    irc: irc?.id as ID,
    options: {
      enabled: !followUpLoading && (type === 'edit' || type === 'renew'),
    },
  });

  return (
    <>
      <IRCFormHeader />
      <IRCSidebar />
      <Container {...containerProps}>
        <IRCForm
          loading={formLoadings}
          step={
            step as
              | 'institutional-profile'
              | 'irc-details'
              | 'research-profile'
              | 'irc-membership'
              | 'supporting-documents'
          }
          ircId={irc?.id}
          researchProfileEditId={irc?.research_info?.[0]?.id}
          supportingDocumentsEditId={irc?.supporting_document?.id}
        />
      </Container>
    </>
  );
}
