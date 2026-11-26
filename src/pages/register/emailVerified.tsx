import { COMPLETE_PROFILE_ROUTE } from '@/route-names';
import Translation from '@components/Translation';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import { Button, Divider, Image, rem, Stack, Text, Title } from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { IconArrowNarrowRight } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import verifyEmailImg from '../../assets/verify-email.png';

const EmailVerified = () => {
  const { setFooterRightContent } = usePreAuthLayout();
  const navigate = useNavigate();
  const { settings } = useAppSettings('general');

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="emailValidation.content.footerContent"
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
    <Stack w={rem(520)} justify="center" align="center" mx="auto">
      <Image radius="md" h={180} w={180} fit="contain" src={verifyEmailImg} />

      <Title ta="center" order={4}>
        <Translation tkey="emailValidation.content.title" />
      </Title>
      <Stack gap={rem(4)} mb="sm">
        <Text c="dimmed" ta="center" fz="body_s">
          <Translation tkey="emailValidation.content.text" />
        </Text>
        <Text c="dimmed" ta="center" fz="caption_l">
          <Translation tkey="emailValidation.content.description" />
        </Text>
      </Stack>
      <Button
        rightSection={<IconArrowNarrowRight />}
        fz="body_s"
        onClick={() =>
          navigate(
            createRoutePath(
              {
                step: 'personal-information',
              },
              COMPLETE_PROFILE_ROUTE,
            ),
          )
        }
      >
        <Translation tkey="emailValidation.content.button" />
      </Button>
      <Divider w="100%" my="sm" />
      <Text c="dimmed" ta="center" fz="body_s">
        <Translation tkey="emailValidation.content.dividerMessage" />
      </Text>
    </Stack>
  );
};

export default EmailVerified;
