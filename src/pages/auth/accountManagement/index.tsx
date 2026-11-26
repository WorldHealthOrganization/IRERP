import { IResponse } from '@/interface/api.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import AuthHeader from '@/layouts/auth/Header';
import { AUTH_DASHBOARD } from '@/route-names';
import {
  changePasswordSchema,
  TChangePassword,
  TSetNewPasswordResponse,
} from '@/validations/auth.validation';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { useUserQuery } from '@hooks/useUserQuery';
import cax, { updateAuthTokens } from '@libs/cax';
import {
  Box,
  Button,
  Card,
  Container,
  PasswordInput,
  rem,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { toastApiError } from '@utils/api.utils';
import { useState } from 'react';
import { Link, NavigateFunction, useNavigate } from 'react-router-dom';

async function changePasswordAndPersist(
  values: { old_password: string; password: string },
  navigate: NavigateFunction,
) {
  const res = await cax().patch<IResponse<TSetNewPasswordResponse>>(
    '/users/update-password/',
    values,
  );
  const { access, refresh } = res.data.data;
  localStorage.setItem(__APP__.tokenKey, access);
  localStorage.setItem(__APP__.refreshTokenKey, refresh);
  updateAuthTokens(access, refresh);
  notifications.show({
    color: 'green',
    title: 'Success!',
    message: 'Password has been changed successfully!',
  });
  navigate(AUTH_DASHBOARD);
}

function AccountManagementFields({ form }: PropsWithForm<TChangePassword>) {
  const user = useUserQuery();
  const navigate = useNavigate();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdate = form.onSubmit(async (values) => {
    setIsUpdating(true);
    try {
      await changePasswordAndPersist(
        { old_password: values.old_password, password: values.newPassword },
        navigate,
      );
    } catch (err) {
      toastApiError(err);
    } finally {
      setIsUpdating(false);
    }
  });

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) appshellOption.navbar.width = 0;
  });

  return (
    <>
      <AuthHeader
        leftSection={<Box></Box>}
        midSection={
          <Text size="lg" fw={600}>
            Account Management
          </Text>
        }
        rightSection={
          <Button
            variant="outline"
            bg="white"
            c="black"
            radius="xl"
            style={{
              border: '1px solid var(--mantine-color-gray-4)',
              boxShadow: 'inherit var(--mantine-shadow-md)',
            }}
            fz="caption_l"
            fw={500}
            component={Link}
            to={AUTH_DASHBOARD}
          >
            Back
          </Button>
        }
      />
      <Container size="xl" w="100%">
        <Card
          bg="white"
          p={{ base: 'sm', sm: 'xl' }}
          radius="lg"
          maw={rem(510)}
          w="100%"
          mx="auto"
        >
          <Stack w="100%" gap={rem(16)} align="start" justify="start">
            <Stack gap={0}>
              <Text fz="body_l" fw={600}>
                Change Password
              </Text>
              <Text c="dimmed" fz="body_s">
                <Translation tkey="accountManagement.description" />
              </Text>
            </Stack>
            <Stack w="100%" justify="center" align="center">
              <TextInput
                w="100%"
                label={<Translation tkey="accountManagement.email" />}
                type="email"
                readOnly
                value={user?.data?.data?.email || ''}
                styles={{
                  input: {
                    color: 'gray',
                  },
                }}
              />
              <PasswordInput
                w="100%"
                label={<Translation tkey="accountManagement.currentPassword" />}
                placeholder="Enter current password"
                key={form.key('old_password')}
                {...form.getInputProps('old_password')}
              />
              <PasswordInput
                w="100%"
                label={<Translation tkey="accountManagement.newPassword" />}
                key={form.key('newPassword')}
                placeholder="Enter new password"
                {...form.getInputProps('newPassword')}
              />
              <PasswordInput
                w="100%"
                label={<Translation tkey="accountManagement.confirmPassword" />}
                key={form.key('confirmPassword')}
                placeholder="Confirm new password"
                {...form.getInputProps('confirmPassword')}
              />
              <Button
                w={rem(170)}
                type="button"
                loading={isUpdating}
                fw={500}
                onClick={() => handleUpdate()}
              >
                <Translation tkey="accountManagement.buttonLabel" />
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Container>
    </>
  );
}

const AccountManagement = withForm<TChangePassword>({
  url: '/users/update-password/',
  mode: 'controlled',
  formMode: 'edit',
  initialValues: {
    old_password: '',
    newPassword: '',
    confirmPassword: '',
  },
  validationSchema: changePasswordSchema,
  validateInputOnBlur: true,
  submitButton: {
    custom: true,
  },
  customSubmitHandler: async (data, { navigate }) => {
    try {
      await changePasswordAndPersist(
        {
          old_password: data.old_password ?? '',
          password: data.newPassword ?? '',
        },
        navigate,
      );
    } catch (err) {
      toastApiError(err);
    }
  },
})({ Component: AccountManagementFields });

export default AccountManagement;
