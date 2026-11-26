import SessionTimeoutModal from '@components/SessionTimeoutModal';
import useAppSettings from '@hooks/useAppSettings';
import { modals } from '@mantine/modals';
import performLogout from '@utils/logout';
import { useEffect, useRef } from 'react';

const DEFAULT_TIMEOUT_MINUTES = 60; // same default as the backend
const WARNING_BEFORE_MS = 2 * 60 * 1000; // 2 minutes before timeout
const WARNING_MODAL_ID = 'session-timeout-warning';
const LAST_ACTIVITY_KEY = 'lastActivity';

const ACTIVITY_EVENTS = [
  'click',
  'mousemove',
  'keydown',
  'scroll',
  'touchstart',
];

/**
 * Minutes of inactivity before logout, from the backend INACTIVITY_TIMEOUT
 * setting (Authentication group). Falls back to 60 when missing or invalid.
 */
export function getInactivityTimeoutMs(
  results?: { field_key?: string; field_value?: unknown }[],
) {
  const value = results?.find(
    (setting) => setting.field_key === 'INACTIVITY_TIMEOUT',
  )?.field_value;
  const minutes = Number(value);
  return (
    (Number.isFinite(minutes) && minutes > 0
      ? minutes
      : DEFAULT_TIMEOUT_MINUTES) *
    60 *
    1000
  );
}

export default function useAutoLogout() {
  const warningShownRef = useRef<boolean>(false);
  const authSettings = useAppSettings(false, {
    filter: 'group_name=authentication',
  });
  const timeoutMsRef = useRef<number>(getInactivityTimeoutMs());
  timeoutMsRef.current = getInactivityTimeoutMs(
    authSettings.data?.data?.results,
  );

  useEffect(() => {
    if (!localStorage.getItem(LAST_ACTIVITY_KEY)) {
      localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
    }

    const onActivity = () => {
      const refreshToken = localStorage.getItem('irerp_refresh');
      if (refreshToken) {
        localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
      }
    };

    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, onActivity, { passive: true }),
    );

    const interval = setInterval(() => {
      try {
        const refreshToken = localStorage.getItem('irerp_refresh');
        if (!refreshToken) return;

        const lastActivity = parseInt(
          localStorage.getItem(LAST_ACTIVITY_KEY) || '0',
          10,
        );
        const elapsed = Date.now() - lastActivity;
        const timeoutMs = timeoutMsRef.current;
        const remaining = timeoutMs - elapsed;

        if (remaining <= 0) {
          try {
            modals.close(WARNING_MODAL_ID);
          } catch {
            /* already closed */
          }
          warningShownRef.current = false;
          performLogout({ expired: true });
          return;
        }

        const warnBeforeMs = Math.min(WARNING_BEFORE_MS, timeoutMs / 2);
        if (remaining <= warnBeforeMs && !warningShownRef.current) {
          warningShownRef.current = true;

          modals.open({
            modalId: WARNING_MODAL_ID,
            size: 'md',
            centered: true,
            withCloseButton: false,
            closeOnClickOutside: false,
            closeOnEscape: false,
            children: (
              <SessionTimeoutModal
                context={{ closeModal: () => modals.close(WARNING_MODAL_ID) }}
                id={WARNING_MODAL_ID}
                innerProps={{
                  timeRemainingSeconds: Math.ceil(remaining / 1000),
                  onLogout: () => {
                    try {
                      modals.close(WARNING_MODAL_ID);
                    } catch {
                      /* already closed */
                    }
                    warningShownRef.current = false;
                    performLogout({ expired: true });
                  },
                  onStayLoggedIn: () => {
                    localStorage.setItem(
                      LAST_ACTIVITY_KEY,
                      Date.now().toString(),
                    );
                    warningShownRef.current = false;
                    try {
                      modals.close(WARNING_MODAL_ID);
                    } catch {
                      /* already closed */
                    }
                  },
                }}
              />
            ),
          });
        }
      } catch {
        // Interval error — non-recoverable, silently ignore
      }
    }, 5000);

    return () => {
      ACTIVITY_EVENTS.forEach((event) =>
        window.removeEventListener(event, onActivity),
      );
      clearInterval(interval);
    };
  }, []);
}
