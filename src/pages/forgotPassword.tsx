import { RESET_PASSWORD } from '@/route-names';
import {
  forgotPasswordSchema,
  TForgotPassword,
  TForgotPasswordResponse,
} from '@/validations/auth.validation';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import useTranslation from '@hooks/useTranslation';
import {
  Button,
  Flex,
  Grid,
  rem,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { IconArrowNarrowRight } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function ForgotPassword() {
  // const theme = useMantineTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const form = useForm<TForgotPassword>({
    mode: 'uncontrolled',
    initialValues: {
      email: sessionStorage.getItem('IRERP_LOGIN_EMAIL') || '',
    },
    validate: zodResolver(forgotPasswordSchema),
  });

  const fpMutate = useFetch<'post', TForgotPassword, TForgotPasswordResponse>(
    '/users/request-reset-password/',
    'post',
    {
      onSuccess: () => {
        navigate(RESET_PASSWORD);
      },
      onError: (error) => {
        if (error?.error) {
          toastError(error.error);
        }
      },
    },
  );

  function handleSubmit(values: TForgotPassword) {
    fpMutate.mutate(values);
  }
  const { setFooterRightContent } = usePreAuthLayout();

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="login.content.footerContent"
        // @ts-expect-error ts(2769)
        components={{
          Link1: (
            <Text
              fz="caption_l"
              component={Link}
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

  return (
    <Grid>
      <Grid.Col span={{ sm: 5 }}>
        <Title order={5} mb={rem(8)}>
          Forgot Your Password?
        </Title>
        <Text c="dimmed" fz="body_s">
          Don't worry, we'll send you a link to reset your password.
        </Text>
      </Grid.Col>
      <Grid.Col span={{ sm: 7 }}>
        <Stack align="flex-start" component="form">
          <TextInput
            w="100%"
            label={<Translation tkey="forgotPassword.inputlabel" />}
            placeholder={t('forgotPassword.inputPlaceHolder')}
            type="email"
            // key={form.key('email')}
            // {...form.getInputProps('email')}
            onChange={(e) =>
              form.setFieldValue('email', (e.target.value || '').toLowerCase())
            }
            value={form.getValues().email}
            error={form.errors.email}
          />
          <Flex justify="flex-end" w="100%">
            <Button
              type="submit"
              // @ts-expect-error ts(2769)
              onClick={form.onSubmit(handleSubmit)}
              loading={fpMutate.isPending}
              data-testid="forgot-password-submit-button"
              rightSection={<IconArrowNarrowRight />}
              fz="body_s"
              disabled={!form.getValues().email}
            >
              <Translation tkey="forgotPassword.btnText" />
            </Button>
          </Flex>
        </Stack>
      </Grid.Col>
    </Grid>
  );
}
