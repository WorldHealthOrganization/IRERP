import { IResponse } from '@/interface/api.interface';
import {
  AUTH_DASHBOARD,
  FORGOT_PASSWORD_ROUTE,
  GET_STARTED_ROUTE,
  VERIFY_LOGIN_OTP_ROUTE,
} from '@/route-names';
import {
  loginSchema,
  TLogin,
  TLoginResponse,
} from '@/validations/auth.validation';
import { RECAPTCHA_SITE_KEY } from '@/configs/branding.config';
import Recaptcha from '@components/Recaptcha';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useGlobalState from '@hooks/useGlobalState';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import {
  Anchor,
  Button,
  Flex,
  Grid,
  PasswordInput,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { IconArrowNarrowRight, IconEye, IconEyeOff } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import toastError from '@utils/toastError';
import { useEffect, useState } from 'react';
import { Trans } from 'react-i18next';
import { Link, Navigate, useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string>('');
  const { setUser, setLogin, setLogout } = useGlobalState();
  const email = sessionStorage.getItem('IRERP_LOGIN_EMAIL') || '';
  const theme = useMantineTheme();
  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      email: email || '',
      password: '',
    },
    validate: zodResolver(loginSchema),
  });

  const fetchData = useFetch<'post', TLogin, TLoginResponse>(
    '/auth/token',
    'post',
    {
      onSuccess: async (data: IResponse<TLoginResponse>) => {
        try {
          setLogin(data.data);

          // @ts-expect-error ts(2322)
          if (data?.data?.otp_enabled) {
            navigate(
              // @ts-expect-error ts(2322)
              `${VERIFY_LOGIN_OTP_ROUTE}?email=${email}&token=${data?.data?.token}`,
            );
          } else {
            navigate(AUTH_DASHBOARD);
          }
        } catch (error) {
          toastApiError(error);
        }
      },
      onError: (error: IResponse<TLoginResponse>) => {
        setUser(null);
        setLogout();
        if (!error.error) return;
        toastApiError(error);
        form.setFieldError(
          'password',
          typeof error?.error?.details === 'string' && error?.error?.details,
        );
      },
    },
  );

  const sendRecaptchaToken = useFetch<'post', { token: string }>(
    '/validate-recaptcha/',
    'post',
    {
      onError: (error) => {
        if (!error.error) return;
        toastError(error.error);
      },
    },
  );
  const { setFooterRightContent } = usePreAuthLayout();

  function onLogin(values: TLogin) {
    const data = { ...values, password: values.password.trim() };
    if (email) {
      data.email = email;
      fetchData.mutate(data);
    }
  }

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="login.content.footerContent"
        // @ts-expect-error ts(2769)
        components={{
          Link1: (
            <Text
              component={Link}
              fz="caption_l"
              td="underline"
              to="/cms/terms_and_conditions"
            />
          ),
          Link2: (
            <Text
              component={Link}
              fz="caption_l"
              td="underline"
              to="/cms/privacy_policy"
            />
          ),
        }}
      />,
    );
  }, [setFooterRightContent]);

  useEffect(() => {
    form.initialize({
      email: email || '',
      password: '',
    });
  }, [email]);

  useEffect(() => {
    if (token) {
      sendRecaptchaToken.mutate({ token });
    }
  }, [token]);

  if (!email) {
    return <Navigate to={GET_STARTED_ROUTE} />;
  }

  return (
    <Grid gutter={{ base: rem(30), md: rem(50) }}>
      <Grid.Col span={{ sm: 5 }}>
        <Stack align="flex-start" gap="xs" justify="center">
          <Title order={5}>
            <Translation tkey="login.passwordPage.title" />
          </Title>
          <Text c="dimmed" fz="body_s">
            <Translation
              tkey="login.passwordPage.description"
              options={{ email }}
            />
          </Text>
          <Text c="dimmed" fz="caption_l">
            <Trans
              i18nKey="login.passwordPage.description2"
              components={{
                Link: <Link to={GET_STARTED_ROUTE} className="underline" />,
              }}
            />
          </Text>
        </Stack>
      </Grid.Col>
      <Grid.Col span={{ sm: 7 }}>
        <Stack
          mx="auto"
          component="form"
          // @ts-expect-error ok here
          onSubmit={form.onSubmit(onLogin)}
        >
          <PasswordInput
            label={<Translation tkey="login.content.password" />}
            // placeholder={t('login.content.passwordPlaceholder')}
            placeholder={`Enter your password for ${email}`}
            labelProps={{
              style: {
                fontSize: theme.fontSizes.caption_l,
              },
            }}
            w="100%"
            visibilityToggleIcon={({ reveal }: { reveal: boolean }) =>
              reveal ? (
                <IconEye
                  style={{
                    width: 'var(--psi-icon-size)',
                    height: 'var(--psi-icon-size)',
                  }}
                />
              ) : (
                <IconEyeOff
                  style={{
                    width: 'var(--psi-icon-size)',
                    height: 'var(--psi-icon-size)',
                  }}
                />
              )
            }
            {...form.getInputProps('password')}
          />
          {RECAPTCHA_SITE_KEY && <Recaptcha setToken={setToken} />}
          <Flex
            justify="space-between"
            align={{ base: 'left', sm: 'center' }}
            direction={{ base: 'column', sm: 'row' }}
          >
            <Anchor
              component={Link}
              to={FORGOT_PASSWORD_ROUTE}
              c="blue.8"
              td="underline"
            >
              <Translation tkey="login.content.forgotPassword" />
            </Anchor>
            <Button
              type="submit"
              rightSection={<IconArrowNarrowRight />}
              disabled={!form.getValues().password}
              loading={fetchData.isPending}
              fz="body_s"
            >
              <Translation tkey="login.content.login" />
            </Button>
          </Flex>
        </Stack>
      </Grid.Col>
    </Grid>
  );
}
