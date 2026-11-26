import { useEffect, useState } from 'react';

const useOtpTimer = (initialTime = __OTP_COOLDOWN_TIME__) => {
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isResendEnabled, setIsResendEnabled] = useState(false);

  // Initial timer value in seconds
  // const initialTime = 120;
  const [fetchEnabled, setFetchEnabled] = useState(false);
  useEffect(() => {
    const storedStartTime = localStorage.getItem('otpStartTime');

    if (storedStartTime) {
      const startTime = parseInt(storedStartTime, 10);
      const elapsedTime = Math.floor((Date.now() - startTime) / 1000); // time in seconds
      const remainingTime = Math.max(initialTime - elapsedTime, 0); // Don't allow negative time

      setTimeLeft(remainingTime);

      if (remainingTime === 0) {
        setIsResendEnabled(true);
      }
    } else {
      localStorage.setItem('otpStartTime', Date.now().toString());
    }

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          setIsResendEnabled(true);
          setFetchEnabled(false);
          localStorage.removeItem('otpStartTime');
          clearInterval(timer);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleResendOTP = () => {
    setTimeLeft(initialTime);
    setIsResendEnabled(false);
    setFetchEnabled(true);
    localStorage.setItem('otpStartTime', Date.now().toString());
  };

  return {
    timeLeft,
    isResendEnabled,
    handleResendOTP,
    fetchEnabled,
    setFetchEnabled,
  };
};

export default useOtpTimer;
