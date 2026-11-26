import { RootState } from '@/redux/store';
import { TPlatformConfiguration } from '@/validations/platform.validation';
import { Group, rem, Skeleton, Stack } from '@mantine/core';
import { lazy, Suspense } from 'react';
import { useSelector } from 'react-redux';
import IrcMembership from '../ircMembership';
const PersonalInformationEditForm = lazy(() =>
  import('../personalInformation').then((m) => ({
    default: m.PersonalInformationEditForm,
  })),
);
const ProfessionalInformationEditForm = lazy(() =>
  import('../professionalInformation').then((m) => ({
    default: m.ProfessionalInformationEditForm,
  })),
);
const EducationAndExpertiseEditForm = lazy(() =>
  import('../educationAndExpertise').then((m) => ({
    default: m.EducationAndExpertiseEditForm,
  })),
);
const BankDetailsEditForm = lazy(() =>
  import('../bankDetails').then((m) => ({
    default: m.BankDetailsEditForm,
  })),
);

export interface ProfileFormProps {
  step:
    | 'personal-information'
    | 'professional-information'
    | 'education-and-expertise'
    | 'irc-membership'
    | 'bank-details';
  loading?: boolean;
  settings?: TPlatformConfiguration;
}
export default function ProfileForm({
  step,
  loading = true,
  settings,
}: ProfileFormProps) {
  const isUserFormLoading = useSelector(
    (state: RootState) => state.userForm.loading,
  );
  const loader = (
    <Stack gap={rem(16)}>
      <Stack gap={rem(8)}>
        <Skeleton
          data-testid="profile-skeleton"
          height={36}
          width={'40%'}
          radius={'md'}
        />
        <Skeleton
          data-testid="profile-skeleton"
          height={20}
          width={'80%'}
          radius={'md'}
        />
      </Stack>
      <Stack gap={rem(16)}>
        <Group gap={rem(16)} align={'center'}>
          <Skeleton
            data-testid="profile-skeleton"
            height={rem(64)}
            width={rem(64)}
            circle
          />
          <Skeleton
            data-testid="profile-skeleton"
            height={rem(24)}
            width={'20%'}
            radius={'xl'}
          />
        </Group>
        {Array.from({ length: 5 })
          .fill(0)
          .map((_, i) => (
            <Stack key={i} gap={rem(8)}>
              <Skeleton
                data-testid="profile-skeleton"
                height={rem(24)}
                width={'38%'}
                radius="md"
              />
              <Skeleton
                data-testid="profile-skeleton"
                height={rem(48)}
                radius="xl"
              />
            </Stack>
          ))}
      </Stack>
    </Stack>
  );

  if (loading || isUserFormLoading) {
    return loader;
  }

  switch (step) {
    case 'personal-information':
      return (
        <Suspense fallback={loader}>
          <PersonalInformationEditForm />
        </Suspense>
      );
    case 'professional-information':
      return (
        <Suspense fallback={loader}>
          <ProfessionalInformationEditForm />
        </Suspense>
      );
    case 'education-and-expertise':
      return (
        <Suspense fallback={loader}>
          <EducationAndExpertiseEditForm />
        </Suspense>
      );
    case 'irc-membership':
      return (
        <Suspense fallback={loader}>
          <IrcMembership settings={settings ?? {}} />
        </Suspense>
      );
    case 'bank-details':
      return (
        <Suspense fallback={loader}>
          <BankDetailsEditForm />
        </Suspense>
      );
    default:
      return;
  }
}
