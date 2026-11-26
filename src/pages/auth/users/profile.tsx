import { IResponse } from '@/interface/api.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import AuthHeader from '@/layouts/auth/Header';
import { AUTH_DASHBOARD, EDIT_PROFILE_ROUTE } from '@/route-names';
import { TUser } from '@/validations/user.validation';
import DownloadCV from '@components/DownloadCV';
import ProfileAvatar from '@components/profile/viewProfile';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import {
  ActionIcon,
  Button,
  Card,
  Container,
  Divider,
  Flex,
  Group,
  Loader,
  Stack,
  Text,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconEdit,
  IconFileDescription,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import BankDetailsView, { useBankDetails } from './profile/bankDetails';
import EducationExpertise from './profile/educationExpertise';
import IrcMembership from './profile/ircMembership';
import PersonalDetail from './profile/personalDetail';
import ProfessionalInfo from './profile/professionalInfo';

export default function UserProfile() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const settings = usePlatformSettings();
  const userDataGeneral = useFetch<'get', IResponse<TUser>>(
    `/profiles/${searchParams.get('id')}`,
    'get',
    { enabled: !!searchParams.get('id') },
  );
  const userDataOwn = useUserQuery();
  const userDataGeneralError = userDataGeneral.error as {
    code?: number;
  } | null;
  // Own profile, superusers, or Secretary / Secretary Admin / Account users
  // viewing others. Those roles only get reviewers of their IRC; others 403.
  const mayViewBankDetails =
    !searchParams.get('id') || !!userDataOwn.data?.data?.can_view_bank_details;
  const bankDetails = useBankDetails(
    (searchParams.get('id') as ID | null) ?? undefined,
    mayViewBankDetails,
  );
  const canViewBankDetails = mayViewBankDetails && !bankDetails.isError;

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) appshellOption.navbar.width = 0;
  });

  const personalDetailsRef = useRef<HTMLDivElement>(null);
  const professionalInfoRef = useRef<HTMLDivElement>(null);
  const educationExpertiseRef = useRef<HTMLDivElement>(null);
  const ircMembershipRef = useRef<HTMLDivElement>(null);
  const bankDetailsRef = useRef<HTMLDivElement>(null);
  const scrollableRef = useRef<HTMLDivElement>(null);

  const userData = useMemo(
    () => (searchParams.get('id') ? userDataGeneral : userDataOwn),
    [userDataGeneral, userDataOwn, searchParams.get('id')],
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        root: scrollableRef.current,
        threshold: 0.2,
      },
    );
    const sections = [
      personalDetailsRef.current,
      professionalInfoRef.current,
      educationExpertiseRef.current,
      ircMembershipRef.current,
      bankDetailsRef.current,
    ];
    sections.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => {
      sections.forEach((section) => {
        if (section) observer.unobserve(section);
      });
    };
  }, []);

  const scrollToSection = (section: string) => {
    const refs: { [key: string]: React.RefObject<HTMLDivElement> } = {
      personal_details: personalDetailsRef,
      professional_info: professionalInfoRef,
      education_expertise: educationExpertiseRef,
      irc_membership: ircMembershipRef,
      bank_details: bankDetailsRef,
    };

    refs[section]?.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <>
      <AuthHeader
        midSection={
          <Group justify="center">
            <Text size="lg" fw={600}>
              Profile Details
            </Text>
          </Group>
        }
        leftSection={
          <Group>
            <Button
              leftSection={<IconArrowLeft />}
              variant="outline"
              onClick={() =>
                searchParams.get('id') ? navigate(-1) : navigate(AUTH_DASHBOARD)
              }
            >
              Back
            </Button>
          </Group>
        }
      />
      <Container size="lg" mah="calc(100vh - 164px)">
        {!!searchParams.get('id') && userDataGeneral.isError ? (
          <Card bg="white" p={34} radius="md" ta="center">
            <Stack gap="xs" align="center">
              <Text size="xl" fw={600}>
                {userDataGeneralError?.code === 403
                  ? '403 Forbidden'
                  : 'Unable to load profile'}
              </Text>
              <Text c="dimmed">
                {userDataGeneralError?.code === 403
                  ? 'You do not have permission to view this profile.'
                  : 'Something went wrong while loading this profile. Please try again.'}
              </Text>
              <Button variant="outline" onClick={() => navigate(-1)}>
                Go back
              </Button>
            </Stack>
          </Card>
        ) : !userData?.isLoading ? (
          <Card bg={'white'} px={34} pt={34} radius={'md'}>
            <Group gap={64} align="start" justify="start">
              <Stack
                style={{ width: '36%' }}
                display={{ base: 'none', sm: 'block' }}
              >
                <Stack gap={'sm'}>
                  <Flex align="center" gap="sm">
                    <ProfileAvatar
                      src={userData?.data?.data?.image}
                      name={
                        userData?.data?.data?.first_name +
                        ' ' +
                        (userData?.data?.data?.middle_name
                          ? userData?.data?.data?.middle_name + ' '
                          : '') +
                        userData?.data?.data?.last_name
                      }
                      size={64}
                      userId={userData?.data?.data?.id as ID}
                      detailsSlot={
                        <Text fz="caption_l" c="dimmed">
                          <Translation tkey="userProfile.registerd_on" />
                          {userData?.data?.data?.date_joined
                            ? ' : ' +
                              dayjs(userData?.data?.data?.date_joined).format(
                                'MM/DD/YYYY',
                              )
                            : '-'}
                        </Text>
                      }
                      textProps={{ size: '24px', fw: 600 }}
                      disabled
                    />
                    {!searchParams.get('id') && (
                      <Flex style={{ alignSelf: 'flex-start' }}>
                        <ActionIcon
                          aria-label="Edit profile"
                          size="lg"
                          variant="outline"
                          color="gray"
                          radius={8}
                          onClick={() => {
                            navigate(
                              EDIT_PROFILE_ROUTE.replace(
                                ':step',
                                'personal-information',
                              ),
                            );
                          }}
                        >
                          <IconEdit size={20} strokeWidth={2} />
                        </ActionIcon>
                      </Flex>
                    )}
                  </Flex>
                  <DownloadCV
                    {...(searchParams.get('id') !== null &&
                      searchParams.get('id') !== undefined &&
                      searchParams.get('id') && {
                        userId: searchParams.get('id') as ID,
                      })}
                  >
                    {(props) => (
                      <Button
                        data-testid="download-cv-button"
                        component="a"
                        fz="body_m"
                        leftSection={<IconFileDescription size={18} />}
                        {...props}
                      >
                        <Text>
                          <Translation tkey="userProfile.download_cv" />
                        </Text>
                      </Button>
                    )}
                  </DownloadCV>
                </Stack>
                <Divider my={24} />
                <Stack gap={0}>
                  {[
                    {
                      key: 'personal_details',
                      label: 'userProfile.sectionTitle.personal_details',
                    },
                    {
                      key: 'professional_info',
                      label: 'userProfile.sectionTitle.professional_info',
                    },
                    {
                      key: 'education_expertise',
                      label: 'userProfile.sectionTitle.education_expertise',
                    },
                    {
                      key: 'irc_membership',
                      label: 'userProfile.sectionTitle.irc_membership',
                    },
                    ...(canViewBankDetails
                      ? [
                          {
                            key: 'bank_details',
                            label: 'userProfile.sectionTitle.bank_details',
                          },
                        ]
                      : []),
                  ].map((section) => (
                    <Stack key={section.key} py="12">
                      <Text
                        data-testid={`nav-section-${section.key}`}
                        size="lg"
                        fw={400}
                        fs="sm"
                        style={{ cursor: 'pointer' }}
                        c={activeSection === section.key ? 'black' : 'dimmed'}
                        td={
                          activeSection === section.key ? 'underline' : 'none'
                        }
                        onClick={() => scrollToSection(section.key)}
                      >
                        <Translation
                          tkey={section.label}
                          options={{
                            IRC: settings.settings?.erc_name || 'IRC',
                          }}
                        />
                      </Text>
                    </Stack>
                  ))}
                </Stack>
              </Stack>

              <Stack
                ref={scrollableRef}
                mah={'calc(100vh - 150px)'}
                flex={1}
                style={{
                  width: '64%',
                  overflowY: 'scroll',
                  overflowX: 'hidden',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
                <Stack gap={32}>
                  <Stack ref={personalDetailsRef} id="personal_details">
                    {userData?.data?.data && (
                      <PersonalDetail userData={userData.data.data} />
                    )}
                  </Stack>
                  <Stack ref={professionalInfoRef} id="professional_info">
                    {userData?.data?.data && (
                      <ProfessionalInfo userData={userData?.data?.data} />
                    )}
                  </Stack>
                  <Stack ref={educationExpertiseRef} id="education_expertise">
                    {userData?.data?.data && (
                      <EducationExpertise userData={userData?.data?.data} />
                    )}
                  </Stack>
                  <Stack ref={ircMembershipRef} id="irc_membership">
                    {userData?.data?.data && (
                      <IrcMembership userData={userData?.data?.data} />
                    )}
                  </Stack>
                  {canViewBankDetails && (
                    <Stack ref={bankDetailsRef} id="bank_details">
                      {userData?.data?.data && (
                        <BankDetailsView
                          profileId={
                            (searchParams.get('id') as ID | null) ?? undefined
                          }
                        />
                      )}
                    </Stack>
                  )}
                </Stack>
              </Stack>
            </Group>
          </Card>
        ) : (
          <Loader data-testid="loading-indicator" />
        )}
      </Container>
    </>
  );
}
