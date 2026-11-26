import { ROUTEMAP } from '@/route-names';
import { useLocalStorage } from '@mantine/hooks';
import { PropsWithChildren } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PreAuthWrapper({ children }: PropsWithChildren) {
  const navigate = useNavigate();
  const [accessToken] = useLocalStorage({
    defaultValue: '',
    key: __APP__.tokenKey,
  });

  if (accessToken) {
    navigate(ROUTEMAP.AUTH_DASHBOARD);
  }

  return <>{children}</>;
}
