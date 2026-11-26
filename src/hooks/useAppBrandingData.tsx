import { fetchBrandingData } from '@/redux/slices/branding.slice';
import { AppDispatch, RootState } from '@/redux/store';
import { TPlatformConfiguration } from '@/validations/platform.validation';
import { notifications } from '@mantine/notifications';
import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

interface BrandingDataHook {
  brandingData: TPlatformConfiguration | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

const extractErrorInfo = (
  error: unknown,
): { message: string; isRetryable: boolean } => {
  if (!error) {
    return { message: 'Unknown error occurred', isRetryable: true };
  }

  if (typeof error === 'string') {
    const lowerError = error.toLowerCase();
    return {
      message: error,
      isRetryable: !isNonRetryableError(lowerError),
    };
  }

  let errorMessage = 'Unknown error occurred';
  let statusCode: number | undefined;

  if (error && typeof error === 'object') {
    const errorObj = error as Record<string, unknown>;

    if (errorObj.response && typeof errorObj.response === 'object') {
      const response = errorObj.response as Record<string, unknown>;
      if (response.data && typeof response.data === 'object') {
        const data = response.data as Record<string, unknown>;
        if (typeof data.error === 'string') {
          errorMessage = data.error;
        }
      }
      if (typeof response.status === 'number') {
        statusCode = response.status;
      }
    }

    if (
      errorMessage === 'Unknown error occurred' &&
      typeof errorObj.message === 'string'
    ) {
      errorMessage = errorObj.message;
    }
  }

  const finalMessage = String(errorMessage);
  const lowerMessage = finalMessage.toLowerCase();

  let userMessage = finalMessage;

  if (statusCode) {
    switch (statusCode) {
      case 500:
        userMessage =
          'Server error (500). Please try again later or contact support.';
        break;
      case 502:
        userMessage =
          'Server error (502). Bad gateway - please try again later.';
        break;
      case 503:
        userMessage = 'Server error (503). Service temporarily unavailable.';
        break;
      case 504:
        userMessage =
          'Server error (504). Gateway timeout - please try again later.';
        break;
    }
  } else {
    if (
      lowerMessage.includes('net::err') ||
      lowerMessage.includes('network error') ||
      lowerMessage.includes('failed to fetch')
    ) {
      userMessage =
        'Network connection error. Please check your internet connection.';
    } else if (lowerMessage.includes('cors')) {
      userMessage = 'Cross-origin request blocked. Please contact support.';
    } else if (lowerMessage.includes('timeout')) {
      userMessage = 'Request timeout. Please try again.';
    }
  }

  return {
    message: userMessage,
    isRetryable:
      !isNonRetryableError(lowerMessage) && !isNonRetryableStatus(statusCode),
  };
};

const isNonRetryableError = (errorMessage: string): boolean => {
  const nonRetryablePatterns = [
    '500',
    '502',
    '503',
    '504',
    'server error',
    'net::err',
    'network error',
    'cors',
    'failed to fetch',
    'connection refused',
  ];

  return nonRetryablePatterns.some((pattern) => errorMessage.includes(pattern));
};

const isNonRetryableStatus = (statusCode?: number): boolean => {
  if (!statusCode) return false;
  return [500, 502, 503, 504].includes(statusCode);
};

export const useAppBrandingData = (): BrandingDataHook => {
  const {
    brandingData,
    loading: isLoading,
    error,
  } = useSelector((state: RootState) => state.branding);

  const dispatch = useDispatch<AppDispatch>();
  const hasAttemptedRef = useRef(false);
  const shouldStopRetryingRef = useRef(false);

  const refresh = useCallback(() => {
    if (isLoading) return;

    if (brandingData && !error) return;

    if (shouldStopRetryingRef.current) return;

    if (hasAttemptedRef.current) return;

    hasAttemptedRef.current = true;

    dispatch(fetchBrandingData({ group_name: 'branding' }))
      .unwrap()
      .then(() => {
        hasAttemptedRef.current = false;
      })
      .catch((err: unknown) => {
        const { message: userFriendlyMessage, isRetryable } =
          extractErrorInfo(err);

        if (!isRetryable) {
          shouldStopRetryingRef.current = true;
        } else {
          hasAttemptedRef.current = false;
        }

        notifications.show({
          title: 'Error!',
          color: 'red',
          message: userFriendlyMessage,
          autoClose: isRetryable ? 5000 : false,
        });
      });
  }, [dispatch, isLoading, brandingData, error]);

  useEffect(() => {
    if (
      !brandingData &&
      !isLoading &&
      !hasAttemptedRef.current &&
      !shouldStopRetryingRef.current &&
      !error
    ) {
      refresh();
    }
  }, []);

  const manualRefresh = useCallback(() => {
    shouldStopRetryingRef.current = false;
    hasAttemptedRef.current = false;
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (hasAttemptedRef.current) return;

    if (
      !brandingData &&
      !isLoading &&
      !shouldStopRetryingRef.current &&
      !error
    ) {
      refresh();
    }
  }, [brandingData, isLoading, error]);

  return {
    brandingData,
    isLoading,
    error,
    refresh: manualRefresh,
  };
};
