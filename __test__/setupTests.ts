import '@testing-library/jest-dom'; // for extended jest matchers
import axios, { AxiosError } from 'axios';

// Tests must not reach a real server. Any request that is not mocked fails at
// once as a network error instead of opening a socket, which could still be
// connecting when the test environment is torn down.
axios.defaults.adapter = (config) =>
  Promise.reject(
    new AxiosError(
      `Network access is disabled in tests: ${config.method?.toUpperCase()} ${config.url}`,
      AxiosError.ERR_NETWORK,
      config,
    ),
  );

// jsdom does not implement ResizeObserver (used by Mantine ScrollArea etc.)
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(globalThis, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: ResizeObserverStub,
});

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: unknown) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: (
      eventName: unknown,
      callback: ({ matches }: { matches: boolean }) => void,
    ) => {
      if (eventName === 'change') {
        // Call the callback function when the media query changes
        callback({ matches: true });
      }
    },
    removeEventListener: () => {},
    dispatchEvent: (event: Event) => {
      if (event.type === 'change') {
        // Call the onchange callback function when the media query changes
        // @ts-expect-error onchange is valid
        if (this?.onchange) {
          // @ts-expect-error onchange is valid
          this?.onchange(event);
        }
      }
    },
  }),
});
