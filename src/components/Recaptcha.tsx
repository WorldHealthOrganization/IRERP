import { useCallback, useEffect } from 'react';
import { GoogleReCaptcha, useGoogleReCaptcha } from 'react-google-recaptcha-v3';

interface RecaptchaProps {
  setToken: (token: string) => void;
}

export default function Recaptcha({ setToken }: RecaptchaProps) {
  const { executeRecaptcha } = useGoogleReCaptcha();

  const verifyRecaptcha = useCallback(async () => {
    if (!executeRecaptcha) return;
    const token = await executeRecaptcha('login');
    setToken(token);
  }, [executeRecaptcha]);

  useEffect(() => {
    verifyRecaptcha();
  }, [executeRecaptcha]);
  return <GoogleReCaptcha onVerify={setToken} />;
}
