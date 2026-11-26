import { AUTH_DASHBOARD } from '@/route-names';
import { TLoginResponse } from '@/validations/auth.validation';
import { TUser } from '@/validations/user.validation';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useGlobalState from '@hooks/useGlobalState';
import useOtpTimer from '@hooks/useOtpTimer';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import {
  Button,
  Divider,
  Flex,
  Paper,
  PinInput,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconArrowNarrowRight,
  IconInfoCircleFilled,
} from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

const LoginOtpVerification = () => {
  const { setFooterRightContent } = usePreAuthLayout();
  const [searchParams, setSearchParams] = useSearchParams();

  const [enableButton, setEnableButton] = useState<boolean | string>(false);
  const [otpValues, setOtpValues] = useState<number | null | string>(null);
  const [token, setToken] = useState<string | null>(searchParams.get('token'));
  const { setLogin } = useGlobalState();

  const navigate = useNavigate();

  const verifyOtp = useFetch<
    'post',
    { otp: string; token: string },
    TLoginResponse
  >('/otp/verify', 'post', {
    onSuccess: (data) => {
      setLogin(data.data);
      navigate(AUTH_DASHBOARD);
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  });
  const resendOtp = useFetch<'post', TUser, TUser>('/otp/resend', 'post', {
    onSuccess: (data) => {
      notifications.show({
        color: 'green',
        title: 'Success',
        message: 'OTP code is resent to your email ',
      });
      // @ts-expect-error ts(2322)
      searchParams.set('token', data.data.token);
      setSearchParams(searchParams); // Apply updated params
      // @ts-expect-error ts(2322)
      setToken(data.data.token);
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  });
  const { timeLeft, isResendEnabled, handleResendOTP, fetchEnabled } =
    useOtpTimer();

  useFetch(
    `/users/resend-email-verification/?email=${searchParams.get('email') || ''}`,
    'get',
    {
      enabled: fetchEnabled,
      retry: false,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    },
  );

  const handleResentOtp = () => {
    resendOtp.mutate({
      token: token,
    });
    handleResendOTP();
  };

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="login.content.footerContent"
        // @ts-expect-error ts(2769)
        components={{
          Link1: (
            <Text
              component={Link}
              td="underline"
              to="/cms/terms_and_conditions"
            />
          ),
          Link2: (
            <Text component={Link} td="underline" to="/cms/privacy_policy" />
          ),
        }}
      />,
    );
  }, [setFooterRightContent]);

  const handleEmailOtp = () => {
    verifyOtp.mutate({
      otp: otpValues,
      token: token,
    });
  };
  return (
    <Stack
      w={{ base: '100%', sm: '50%' }}
      justify="center"
      align="center"
      mx="auto"
    >
      <Title ta="center" order={5}>
        <Translation tkey="otpEmail.title" />
      </Title>
      <Stack gap={rem(4)} maw={rem(355)}>
        <Text c="dimmed" ta="center" fz="body_s">
          <Translation
            tkey="otpEmail.description"
            options={{ email: searchParams.get('email') || '' }}
          />
        </Text>
        <Text c="dimmed" ta="center" fz="caption_l">
          <Translation tkey="otpEmail.subText" />
        </Text>
      </Stack>
      <PinInput
        oneTimeCode
        length={6}
        placeholder="-"
        size="xl"
        type="number"
        onChange={(value) => {
          if (value.length === 6 && value.trim() !== '') {
            setEnableButton(true);
          } else {
            setEnableButton(false);
          }
        }}
        onComplete={(value) => {
          setOtpValues(value);
          if (value.length === 6 && value.trim() !== '') {
            setEnableButton(true);
          } else {
            setEnableButton(false);
          }
        }}
      />
      <Button
        rightSection={<IconArrowNarrowRight />}
        disabled={!enableButton}
        onClick={handleEmailOtp}
        fz="body_s"
      >
        <Translation tkey="otpEmail.btnText" />
      </Button>
      <Paper radius="md" p="md" maw={rem(400)} withBorder>
        <Flex gap="xs" justify="center">
          <ThemeIcon
            c="blue.7"
            radius="xl"
            size={rem(20)}
            variant="transparent"
          >
            <IconInfoCircleFilled size={22} />
          </ThemeIcon>
          <Text fz="caption_l" c="dimmed">
            <Translation tkey="otpEmail.additionalInfo" />
          </Text>
        </Flex>
      </Paper>
      <Divider w="100%" my="sm" />
      {isResendEnabled ? (
        <Button
          onClick={handleResentOtp}
          rightSection={<IconArrowNarrowRight />}
        >
          {' '}
          <Translation tkey="otpEmail.resendBtn" />
        </Button>
      ) : (
        timeLeft && (
          <Text c="dimmed" ta="center" mb="md" fz="body_s">
            <Translation
              tkey="otpEmail.dividerMessage"
              options={{ timeLeft }}
            />
          </Text>
        )
      )}
    </Stack>
  );
};

export default LoginOtpVerification;
