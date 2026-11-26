import { RECAPTCHA_SITE_KEY } from '@/configs/branding.config';
import { PropsWithChildren } from 'react';
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';

/** Loads Google reCAPTCHA only when a site key is configured. */
export default function RecaptchaProvider({ children }: PropsWithChildren) {
  if (!RECAPTCHA_SITE_KEY) {
    return <>{children}</>;
  }

  return (
    <GoogleReCaptchaProvider reCaptchaKey={RECAPTCHA_SITE_KEY}>
      {children}
    </GoogleReCaptchaProvider>
  );
}
