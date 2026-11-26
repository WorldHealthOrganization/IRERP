import { LOGIN_ROUTE } from '@/route-names';
import Translation from '@components/Translation';
import useGlobalState from '@hooks/useGlobalState';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import { Button, Image, rem, Stack, Text, Title } from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { IconArrowRight } from '@tabler/icons-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import passwordResetSuccessImg from '../../assets/password-reset-success.png';

const PasswordSuccess = () => {
  const { setFooterRightContent } = usePreAuthLayout();
  const { setLogout } = useGlobalState();
  const navigate = useNavigate();

  const { settings } = useAppSettings('general');

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="passwordSuccess.content.footerContent"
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
    <Stack maw={rem(560)} mx="auto" justify="center" align="center">
      <Image src={passwordResetSuccessImg} mah={180} w={180} fit="contain" />
      <Title ta="center" order={4}>
        <Translation tkey="passwordSuccess.content.title" />
      </Title>
      <Text c="dimmed" fz="body_s">
        <Translation tkey="passwordSuccess.content.text" />
      </Text>
      <Button
        rightSection={<IconArrowRight />}
        onClick={() => {
          setLogout();
          navigate(LOGIN_ROUTE);
        }}
      >
        <Translation tkey="passwordSuccess.content.button" />
      </Button>
    </Stack>
  );
};

export default PasswordSuccess;
