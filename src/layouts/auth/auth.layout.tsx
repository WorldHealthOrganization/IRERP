import {
  AppShell,
  AppShellNavbarConfiguration,
  AppShellProps,
  rem,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Draft, produce } from 'immer';
import { useEffect, useState } from 'react';
import { Outlet, useOutletContext } from 'react-router-dom';
import useAutoLogout from '@hooks/useAutoLogout';
import AuthWrapper from './auth.wrapper';
import AuthHeader from './Header';
import Sidebar from './Sidebar';

export interface AuthLayoutContext {
  updateAppShellOptions: (
    setter: (draft: Draft<AppShellProps>) => void,
  ) => void;
  appShellOptions: AppShellProps;
  toggleDesktop: () => void;
  desktopOpened: boolean;
  toggleMobile: () => void;
  mobileOpened: boolean;
}

const initialAppShellOptions = {
  withBorder: false,
  bg: 'gray.0',
  padding: rem(24),
  header: {
    height: 60,
  },
  navbar: {
    width: 300,
    breakpoint: 'sm',
  },
  footer: {
    height: 0,
  },
  aside: {
    width: 0,
    breakpoint: 'sm',
  },
};

export default function AuthLayout() {
  const [appShellOptions, setAppShellOptions] = useState<AppShellProps>(
    initialAppShellOptions,
  );
  const [mobileOpened, { toggle: toggleMobile }] = useDisclosure(false);
  const [desktopOpened, { toggle: toggleDesktop }] = useDisclosure(true);

  useAutoLogout();

  const updateAppShellOptions = (
    setter: (draft: Draft<AppShellProps>) => void,
  ) => {
    setAppShellOptions(produce(setter));
  };

  // initialAppShellOptions always defines the navbar (width, breakpoint)
  const navbarConfig = {
    ...appShellOptions.navbar,
    collapsed: { mobile: !mobileOpened, desktop: !desktopOpened },
  } as AppShellNavbarConfiguration;

  const mergedOptions = {
    ...appShellOptions,
    navbar: navbarConfig,
  };

  return (
    <AuthWrapper>
      <AppShell {...mergedOptions} transitionDuration={300}>
        {appShellOptions.header && appShellOptions.header.height && (
          <AuthHeader
            toggleMobile={toggleMobile}
            mobileOpened={mobileOpened}
            toggleDesktop={toggleDesktop}
            desktopOpened={desktopOpened}
            showDefaultSidebar={!!appShellOptions.navbar?.width}
          />
        )}
        {appShellOptions.navbar && !!appShellOptions.navbar.width && (
          <Sidebar toggleDesktop={toggleDesktop} />
        )}

        <AppShell.Main>
          <Outlet
            context={{
              updateAppShellOptions,
              appShellOptions,
              toggleDesktop,
              desktopOpened,
              toggleMobile,
              mobileOpened,
            }}
          />
        </AppShell.Main>
      </AppShell>
    </AuthWrapper>
  );
}

export function useAuthLayout(
  setter: (draft: Draft<AppShellProps>) => void,
  deps: unknown[] = [],
) {
  const context = useOutletContext<AuthLayoutContext>();
  useEffect(() => {
    context?.updateAppShellOptions?.(setter);
    return () => {
      context?.updateAppShellOptions?.((draft) => {
        draft = initialAppShellOptions;
        return draft;
      });
    };
    // The caller supplies `deps`, like the array of a built-in hook, so it
    // cannot be checked statically.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps]);
}
