import {
  PASSWORD_SUCCESS,
  RESET_PASSWORD_LINK_EXPIRED_ROUTE,
} from '@/route-names';
import {
  setNewPasswordSchema,
  TSetNewPassword,
  TSetNewPasswordResponse,
} from '@/validations/auth.validation';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import useFetch from '@hooks/useFetch';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import useTranslation from '@hooks/useTranslation';
import {
  Button,
  Flex,
  Grid,
  Loader,
  PasswordInput,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { notifications } from '@mantine/notifications';
import { IconArrowNarrowRight } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

export default function VerifyPasswordReset() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const navigate = useNavigate();

  const token = useMemo(() => searchParams.get('token') || '', [searchParams]);
  const email = useMemo(() => searchParams.get('email') || '', [searchParams]);

  const form = useForm<Partial<TSetNewPassword>>({
    mode: 'controlled',
    initialValues: {
      newPassword: '',
      confirmPassword: '',
    },
    validate: zodResolver(setNewPasswordSchema('reset')),
    validateInputOnBlur: true,
  });

  const tokenValidity = useFetch<'get', Record<string, unknown>>(
    `/users/reset-password/?token=${token}`,
    'get',
    {
      retry: false,
      enabled: !!token,
    },
  );

  const setNewPassword = useFetch<
    'post',
    TSetNewPassword,
    TSetNewPasswordResponse
  >('/users/reset-password/', 'post', {
    onSuccess: () => {
      navigate(PASSWORD_SUCCESS);
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  });

  function handleSubmit(values: TSetNewPassword) {
    if (!token) {
      notifications.show({
        color: 'red',
        title: 'Error',
        message: 'Token not found',
      });
      return;
    }
    if (values.newPassword !== values.confirmPassword) {
      notifications.show({
        color: 'red',
        title: 'Error',
        message: 'Passwords do not match',
      });
      return;
    }

    setNewPassword.mutate({
      password: values.newPassword,
      token,
    });
  }

  const { setFooterRightContent } = usePreAuthLayout();

  useEffect(() => {
    if (tokenValidity.isError) {
      navigate(`${RESET_PASSWORD_LINK_EXPIRED_ROUTE}?email=${email}`);
    }
  }, [tokenValidity.isError, email, navigate]);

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

  if (tokenValidity.isLoading) return <Loader />;

  return (
    <>
      <Grid>
        <Grid.Col span={{ sm: 5 }}>
          <Title order={4}>
            {' '}
            <Translation tkey="verifyPasswordReset.title" />
          </Title>
        </Grid.Col>
        <Grid.Col span={{ sm: 7 }}>
          <Stack align="flex-start" component="form">
            <PasswordInput
              w="100%"
              label={<Translation tkey="verifyPasswordReset.createpassword" />}
              placeholder={t('verifyPasswordReset.placeholder')}
              key={form.key('newPassword')}
              {...form.getInputProps('newPassword', { withError: false })}
            />
            <HelperText
              helperText="Passwords must be 8-20 characters, include at least one special character, and one uppercase letter"
              color={form.errors.newPassword ? 'red' : 'gray'}
            />
            <PasswordInput
              w="100%"
              label={<Translation tkey="verifyPasswordReset.confirmpassword" />}
              placeholder={t('verifyPasswordReset.confirmpassword')}
              key={form.key('confirmPassword')}
              {...form.getInputProps('confirmPassword')}
            />
            <Flex justify="flex-end" w="100%">
              <Button
                type="submit"
                // @ts-expect-error ts(2769)
                onClick={form.onSubmit(handleSubmit)}
                data-testid="submit-button"
                disabled={
                  !form.getValues().newPassword ||
                  !form.getValues().confirmPassword
                }
                rightSection={<IconArrowNarrowRight />}
              >
                <Translation tkey="verifyPasswordReset.btnText" />
              </Button>
            </Flex>
          </Stack>
        </Grid.Col>
      </Grid>
      <FormValues form={form} mode="controlled" formState={{}} />
    </>
  );
}
