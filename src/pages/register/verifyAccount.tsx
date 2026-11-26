import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useOtpTimer from '@hooks/useOtpTimer';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import {
  Button,
  Divider,
  Group,
  Image,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import verifyAccImg from '../../assets/verify-account.png';

const VerifyAccount = () => {
  const { setFooterRightContent } = usePreAuthLayout();
  const { timeLeft, isResendEnabled, handleResendOTP, fetchEnabled } =
    useOtpTimer();
  const [searchParams] = useSearchParams();
  const encodedEmail = encodeURIComponent(searchParams.get('email') || '');
  const { settings } = useAppSettings('general');

  useFetch(`/users/resend-email-verification/?email=${encodedEmail}`, 'get', {
    enabled: fetchEnabled,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="accountVerify.content.footer"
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
    <Stack maw={rem(570)} justify="center" align="center" mx="auto">
      <Image radius="md" mah={180} maw={180} fit="contain" src={verifyAccImg} />
      <Title order={4}>
        {' '}
        <Translation tkey="accountVerify.content.title" />
      </Title>

      <Text c="dimmed" ta="center" fz="body_s">
        <Translation
          tkey="accountVerify.content.description"
          options={{ email: searchParams.get('email') || '' }}
          // @ts-expect-error Text is valid prop
          components={{
            Text: <Text component="span" td="underline" />,
          }}
        />
      </Text>
      <Divider w="100%" my="xs" />
      <Text c="dimmed" ta="center" fz="body_s">
        {isResendEnabled ? (
          <Group gap={rem(1)} align="center">
            <Text c="dimmed" size="sm">
              <Translation tkey="accountVerify.content.emailtxt" />
            </Text>
            <Button
              onClick={handleResendOTP}
              variant="transparent"
              size="sm"
              c="blue.6"
              px="xs"
              td="underline"
            >
              <Translation tkey="accountVerify.content.btnText" />
            </Button>
          </Group>
        ) : (
          timeLeft && (
            <Translation
              tkey="accountVerify.content.dividerMessageWithTime"
              options={{ timeLeft }}
            />
          )
        )}
      </Text>
    </Stack>
  );
};

export default VerifyAccount;
