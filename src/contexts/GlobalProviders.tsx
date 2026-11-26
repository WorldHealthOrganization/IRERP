import { store } from '@/redux/store';
import theme from '@/theme';
import CustomLoader from '@components/Loader';
import i18n, { TRANSLATION_NAMESPACES } from '@libs/i18n';
import queryClient from '@libs/queryClient';
import { MantineProvider } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { Notifications } from '@mantine/notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, PropsWithChildren, Suspense } from 'react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import GlobalStateProvider from './GlobalState';

// React Query devtools are for the local dev server only. In any other mode the
// condition is false at build time, so the import is removed from the bundle
// (the package is a devDependency and must not ship).
const ReactQueryDevtools =
  import.meta.env.MODE === 'development'
    ? lazy(() =>
        import('@tanstack/react-query-devtools').then((m) => ({
          default: m.ReactQueryDevtools,
        })),
      )
    : null;

export default function GlobalProviders({
  children,
}: PropsWithChildren<{ qc?: QueryClient }>) {
  return (
    <MantineProvider theme={theme}>
      <I18nextProvider i18n={i18n} defaultNS={TRANSLATION_NAMESPACES}>
        <DatesProvider settings={{ locale: i18n.language, weekendDays: [] }}>
          <Provider store={store}>
            <QueryClientProvider client={queryClient}>
              <GlobalStateProvider>
                <Suspense fallback={<CustomLoader />}>
                  <>{children}</>
                </Suspense>
              </GlobalStateProvider>
              <Notifications position="top-center" />
              {ReactQueryDevtools && (
                <Suspense fallback={null}>
                  <ReactQueryDevtools initialIsOpen={false} />
                </Suspense>
              )}
            </QueryClientProvider>
          </Provider>
        </DatesProvider>
      </I18nextProvider>
    </MantineProvider>
  );
}
