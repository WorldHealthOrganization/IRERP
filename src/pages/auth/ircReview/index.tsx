import { useAuthLayout } from '@/layouts/auth/auth.layout';
import { Card, Container, rem } from '@mantine/core';
import { useRolePermission } from '@utils/rolePermissions';
import { Outlet, useParams } from 'react-router-dom';
import IrcReviewTabs from './components/IrcReviewTabs';
import IrcReviewHeader from './Header';
import useRenewals from './hooks/useRenewals';

const IrcRegisterReview = () => {
  const { id } = useParams();
  const { isSuperAdmin } = useRolePermission({ ircId: id });
  useRenewals({ ircId: id as ID });

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar && isSuperAdmin) appshellOption.navbar.width = 0;
  });

  return (
    <>
      {isSuperAdmin && <IrcReviewHeader />}
      <Container
        p={rem(0)}
        size="xxl"
        {...(isSuperAdmin
          ? {
              mx: 'auto',
            }
          : { ml: 0, fluid: true })}
      >
        <Card
          bg={'white'}
          radius={'xxxl'}
          mb={'md'}
          px={'sm'}
          pt={'sm'}
          pb={0}
          variant="default"
          shadow="lg"
        >
          <IrcReviewTabs />
        </Card>
        <Card
          bg={'white'}
          radius={'xl'}
          p={{ base: rem(18), xs: rem(24), sm: rem(32) }}
          shadow="lg"
        >
          <Outlet />
        </Card>
      </Container>
    </>
  );
};

export default IrcRegisterReview;
