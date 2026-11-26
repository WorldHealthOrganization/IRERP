import expireLinkImg from '@/assets/verify-link.png';
import { GET_STARTED_ROUTE } from '@/route-names';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useOtpTimer from '@hooks/useOtpTimer';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import { Button, Divider, Image, rem, Stack, Text, Title } from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { add, formatDistance } from 'date-fns';
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const VerificationLinkExpired = ({
  isResetPassword = false,
}: {
  isResetPassword?: boolean;
}) => {
  const navigate = useNavigate();
  const { setFooterRightContent } = usePreAuthLayout();
  const { timeLeft, isResendEnabled, handleResendOTP, fetchEnabled } =
    useOtpTimer();
  const [searchParams] = useSearchParams();
  const { settings } = useAppSettings('general');

  useFetch(
    `/users/resend-email-verification/?email=${encodeURIComponent(searchParams.get('email') || '')}`,
    'get',
    {
      enabled: fetchEnabled,
      retry: false,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      noAuth: true,
    },
  );
  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="expireLink.content.footerContent"
        // @ts-expect-error ts(2769)
        components={{
          Link: (
            <Text
              component="a"
              fz="caption_l"
              href={`mailto:${settings?.support_email}`}
              td="underline"
            />
          ),
        }}
      />,
    );
    return () => setFooterRightContent('');
  }, [setFooterRightContent, settings?.support_email]);

  return (
    <Stack
      w={{ base: '100%', sm: '50%' }}
      justify="center"
      align="center"
      mx="auto"
    >
      <Image
        radius="md"
        mah={180}
        maw={180}
        fit="contain"
        src={expireLinkImg}
      />
      <Title ta="center" order={4}>
        <Translation
          tkey={
            isResetPassword
              ? 'expireLink.content.resetPasswordTitle'
              : 'expireLink.content.title'
          }
        />
      </Title>
      <Stack gap={rem(8)}>
        <Text c="dimmed" ta="center" fz="body_s">
          <Translation
            tkey={
              isResetPassword
                ? 'expireLink.content.resetPasswordDescription'
                : 'expireLink.content.description'
            }
          />
        </Text>
        <Text c="dimmed" ta="center" fz="caption_l" mb="sm">
          <Translation
            tkey={
              isResetPassword
                ? 'expireLink.content.resetPasswordDetailedDescription'
                : 'expireLink.content.detailedDescription'
            }
            options={{
              time: formatDistance(
                add(new Date(), { seconds: __EMAIL_RESET_TOKEN_EXPIRY__ }),
                Date.now(),
              ),
            }}
          />
        </Text>
      </Stack>
      {isResetPassword ? (
        <Button fz="body_s" onClick={() => navigate(GET_STARTED_ROUTE)}>
          <Translation tkey="expireLink.content.goToLoginBtn" />
        </Button>
      ) : isResendEnabled ? (
        <Button variant="default" onClick={handleResendOTP}>
          {' '}
          <Translation tkey="expireLink.content.button" />
        </Button>
      ) : (
        timeLeft && (
          <Button variant="default" c="dimmed">
            <Translation
              tkey="expireLink.content.dividerMessageWithTime"
              options={{ timeLeft }}
            />
          </Button>
        )
      )}
      <Divider w="100%" my="sm" />

      <Text c="dimmed" ta="center" fz="body_s">
        <Translation
          tkey="expireLink.content.dividerMessage"
          options={{ email: searchParams.get('email') || '' }}
          // @ts-expect-error Text is valid prop
          components={{
            u: <Text component="span" td="underline" />,
          }}
        />
      </Text>
    </Stack>
  );
};

export default VerificationLinkExpired;
