import { IResponse } from '@/interface/api.interface';
import { EMAIL_VERIFIED, VERIFY_ACCOUNT_FAIL_ROUTE } from '@/route-names';
import { TLoginResponse, TVerifyUser } from '@/validations/auth.validation';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useGlobalState from '@hooks/useGlobalState';
import { Stack, Title } from '@mantine/core';
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function VerifyUser() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { setLogin, setUser } = useGlobalState();
  const navigate = useNavigate();
  const verifyUser = useFetch<'post', TVerifyUser, TLoginResponse>(
    '/users/verify/',
    'post',
    {
      onSuccess: async (data: IResponse<TLoginResponse>) => {
        setLogin(data.data);
        setUser(undefined);
        navigate(EMAIL_VERIFIED);
      },
      onError: () => {
        navigate(
          `${VERIFY_ACCOUNT_FAIL_ROUTE}/?email=${searchParams.get('email')}`,
        );
      },
    },
  );

  useEffect(() => {
    if (token) {
      verifyUser.mutate({
        token,
      });
    }
  }, [token]);

  return (
    <Stack h="100vh" w="100vw" justify="center" align="center">
      <Title order={4}>
        <Translation tkey="verifyToken.title" />
      </Title>
    </Stack>
  );
}
