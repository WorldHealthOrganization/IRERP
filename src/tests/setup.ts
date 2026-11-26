import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock ResizeObserver (for Mantine UI)
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock i18next (Translation Keys)
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key, // Return the key instead of actual translation
  }),
  Trans: ({ children }: { children: string }) => children, // Directly render the text
}));
