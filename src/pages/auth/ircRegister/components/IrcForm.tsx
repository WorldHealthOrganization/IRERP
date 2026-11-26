import { rem, Skeleton, Stack } from '@mantine/core';
import { lazy, Suspense } from 'react';
import { useParams } from 'react-router-dom';
const IrcProfileFormPendingApproval = lazy(
  () => import('../ircFollowUpEdit/ircProfileForm'),
);
const IrcDetailsForm = lazy(() => import('../IrcDetails'));
const SupportingDocumentsForm = lazy(() => import('../ircDocument'));
const IrcMembership = lazy(() => import('../ircMembership'));
const IrcProfileForms = lazy(() => import('../IrcProfile'));
const IrcResearchForm = lazy(() => import('../researchIrcProfile'));

export default function IRCForm({
  step,
  ircId,
  researchProfileEditId,
  supportingDocumentsEditId,
  loading = true,
}: {
  step:
    | 'institutional-profile'
    | 'irc-details'
    | 'research-profile'
    | 'irc-membership'
    | 'supporting-documents';
  ircId?: ID;
  researchProfileEditId?: ID;
  supportingDocumentsEditId?: ID;
  loading?: boolean;
}) {
  const { type } = useParams();
  const researchProfileEditOptions = researchProfileEditId && {
    mode: 'edit',
    id: researchProfileEditId,
    getUrl: `/institution/research-overview/${researchProfileEditId}/`,
    disableGet: true,
  };

  const membershipEditOptions = ircId && {
    mode: 'edit',
    id: ircId,
    disableGet: true,
  };

  const supportingDocumentsEditOptions = supportingDocumentsEditId && {
    mode: 'edit',
    id: supportingDocumentsEditId,
    disableGet: true,
    getUrl: `/irc/supporting-documents/${supportingDocumentsEditId}/`,
  };

  const loader = (
    <Stack pb="md">
      <Skeleton h={rem(24)} w="50%" />
      <Stack gap="sm" mb="lg">
        <Skeleton h={rem(16)} />
        <Skeleton h={rem(16)} />
        <Skeleton h={rem(16)} />
      </Stack>
      {Array.from({ length: 5 }).map((_, index) => (
        <Stack gap="sm" key={index}>
          <Skeleton h={rem(14)} w="25%" />
          <Skeleton h={rem(36)} />
          <Skeleton h={rem(12)} w="80%" />
          <Skeleton h={rem(12)} w="40%" />
        </Stack>
      ))}
    </Stack>
  );

  if (loading) {
    return loader;
  }

  switch (step) {
    case 'institutional-profile':
      return (
        <Suspense fallback={loader}>
          {type === 'edit' || type === 'renew' ? (
            <IrcProfileFormPendingApproval />
          ) : (
            <IrcProfileForms />
          )}
        </Suspense>
      );
    case 'irc-details':
      return (
        <Suspense fallback={loader}>
          <IrcDetailsForm />
        </Suspense>
      );
    case 'research-profile':
      return (
        <Suspense fallback={loader}>
          <IrcResearchForm {...researchProfileEditOptions} />
        </Suspense>
      );
    case 'irc-membership':
      return (
        <Suspense fallback={loader}>
          <IrcMembership {...membershipEditOptions} />
        </Suspense>
      );
    case 'supporting-documents':
      return (
        <Suspense fallback={loader}>
          <SupportingDocumentsForm {...supportingDocumentsEditOptions} />
        </Suspense>
      );
    default:
      return;
  }
}
