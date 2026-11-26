import queryClient from '@/libs/queryClient';
import { store } from '@/redux/store';
import theme from '@/theme';
import Loader from '@components/Loader';
import GlobalStateProvider from '@contexts/GlobalState';
import i18n from '@libs/i18n';
import { MantineProvider } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';

export const TestProvider = ({ children }: { children: React.ReactNode }) => (
  <GoogleReCaptchaProvider reCaptchaKey={__ENV__.VITE_RECAPTCHA_SITE_KEY}>
    <MantineProvider theme={theme}>
      <I18nextProvider i18n={i18n}>
        <DatesProvider settings={{ locale: i18n.language }}>
          <Provider store={store}>
            <QueryClientProvider client={queryClient}>
              <GlobalStateProvider>
                <Suspense fallback={<Loader />}>{children}</Suspense>
              </GlobalStateProvider>
            </QueryClientProvider>
          </Provider>
        </DatesProvider>
      </I18nextProvider>
    </MantineProvider>
  </GoogleReCaptchaProvider>
);
