import Translation from '@components/Translation';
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
import passwordResetImage from '../../assets/verify-account.png';
const PasswordReset = () => {
  const { settings } = useAppSettings('general');
  const { setFooterRightContent } = usePreAuthLayout();
  const { timeLeft, isResendEnabled, handleResendOTP } = useOtpTimer();

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="passwordReset.footerMessage"
        // @ts-expect-error ts(2769)
        components={{
          Link: (
            <Text
              component="a"
              href={`mailto:${settings?.support_email}`}
              fz="caption_l"
              td="underline"
            />
          ),
        }}
      />,
    );
    return () => setFooterRightContent('');
  }, [setFooterRightContent, settings?.support_email]);
  return (
    <Stack justify="center" align="center">
      <Image src={passwordResetImage} mah={180} maw={180} fit="contain" />
      <Stack justify="center" align="center" maw={rem(560)}>
        <Title ta="center" order={4}>
          <Translation tkey="passwordReset.title" />
        </Title>

        <Divider w="100%" my="xs" />
        <Text c="dimmed" ta="center" fz="caption_l">
          {isResendEnabled ? (
            <Group gap={rem(1)} align="center">
              <Text c="dimmed" fz="caption_l">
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
                <Translation tkey="passwordReset.btnText" />
              </Button>
            </Group>
          ) : (
            timeLeft && (
              <Text fz="caption_l">
                <Translation
                  tkey="passwordReset.dividerMessageWithTime"
                  options={{ timeLeft }}
                />
              </Text>
            )
          )}
        </Text>

        <Text c="dimmed" fz="caption_l">
          <Translation tkey="passwordReset.emailMassage" />
        </Text>
      </Stack>
    </Stack>
  );
};
export default PasswordReset;
