import { LOGIN_ROUTE, REGISTER_ROUTE } from '@/route-names';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import useGlobalState from '@hooks/useGlobalState';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import useTranslation from '@hooks/useTranslation';
import cax from '@libs/cax';
import {
  ActionIcon,
  Button,
  Flex,
  Grid,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { notifications } from '@mantine/notifications';
import {
  IconArrowNarrowRight,
  IconInfoCircle,
  IconX,
} from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';

export default function CheckEmail() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { setFooterRightContent } = usePreAuthLayout();
  const { setLogout } = useGlobalState();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showExpiredAlert, setShowExpiredAlert] = useState(
    searchParams.get('session_expired') === '1',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      email: '',
    },
    validate: zodResolver(
      z.object({
        email: z
          .string()
          .email({
            message: t('login.validations.emailInvalid'),
          })
          .max(128, {
            message:
              'The email address exceeds the maximum allowed length of 128 characters. Please enter a shorter email address.',
          }),
      }),
    ),
  });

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
              fz="caption_l"
              component={Link}
              td="underline"
              to="/cms/privacy_policy"
            />
          ),
        }}
      />,
    );
  }, [setFooterRightContent]);

  const handleSubmitEmailCheck = async ({ email }: { email: string }) => {
    setIsSubmitting(true);
    await cax(null, { noAuth: true })
      .post(`/email/check/`, { email })
      .then((response) => {
        if (response.status === 200) {
          if (
            (
              response.data as {
                data: { can_login: boolean; can_register: boolean };
              }
            ).data.can_login
          ) {
            setLogout();
            navigate(LOGIN_ROUTE);
            sessionStorage.setItem('IRERP_LOGIN_EMAIL', email);
          } else {
            sessionStorage.setItem('IRERP_REGISTER_EMAIL', email);
            navigate(REGISTER_ROUTE);
          }
        } else {
          toastError(response?.data?.data?.error);
        }
      })
      .catch((err) => {
        const errorMessage = err.message;
        if (errorMessage.includes('')) {
          navigate('/error-element', { state: { errorType: 'invalidEmail' } });
        } else {
          notifications.show({
            title: 'Error',
            message: errorMessage,
          });
        }
      })
      .finally(() => setIsSubmitting(false));
  };

  return (
    <Grid gutter={{ base: rem(30), md: rem(50) }}>
      <Grid.Col span={{ sm: 5 }}>
        <Stack
          justify="center"
          style={(theme) => ({
            [`@media (min-width: ${theme.breakpoints.sm})`]: {
              alignItems: 'center',
            },
          })}
        >
          <Title order={4} ta="left">
            <Translation tkey="login.content.title" />
          </Title>
          <Text c="dimmed" fz="body_s">
            <Translation tkey="login.content.description" />
          </Text>
        </Stack>
      </Grid.Col>
      <Grid.Col span={{ sm: 7 }}>
        {showExpiredAlert && (
          <Paper bg="orange.1" c="orange.8" radius="sm">
            <Group p="xs" px="sm" mb="sm" justify="space-between">
              <Group gap="xs">
                <IconInfoCircle size={16} />
                <Text fz="caption_l" fw={500}>
                  Session expired. Please log in again to continue.
                </Text>
              </Group>
              <ActionIcon
                variant="subtle"
                c="orange.8"
                size="sm"
                onClick={() => {
                  setShowExpiredAlert(false);
                  searchParams.delete('session_expired');
                  setSearchParams(searchParams, { replace: true });
                }}
              >
                <IconX size={14} />
              </ActionIcon>
            </Group>
          </Paper>
        )}
        <Stack
          mx="auto"
          component="form"
          // @ts-expect-error ts(2322)
          onSubmit={form.onSubmit(handleSubmitEmailCheck)}
        >
          <TextInput
            label={<Translation tkey="login.content.email" />}
            type="text"
            placeholder={t('login.content.emailPlaceholder')}
            w="100%"
            // {...form.getInputProps('email')}
            onChange={(e) =>
              form.setFieldValue('email', (e.target.value || '').toLowerCase())
            }
            value={form.getValues().email}
            error={form.errors.email}
            autoComplete="email"
          />

          <HelperText
            helperText={<Translation tkey="login.content.emailHelperText" />}
          />

          <Flex justify="flex-end">
            <Button
              type="submit"
              rightSection={<IconArrowNarrowRight />}
              disabled={isSubmitting || !form.getValues().email}
              loading={isSubmitting}
              // bg="gray.2"
              fz="body_s"
            >
              <Translation tkey="login.content.continue" />
            </Button>
          </Flex>
        </Stack>
      </Grid.Col>
    </Grid>
  );
}
