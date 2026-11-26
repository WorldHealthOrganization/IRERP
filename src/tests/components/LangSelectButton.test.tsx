import LangSelectButton from '@components/langSelectButton';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { TestProvider } from '../component/TestProvider'; // update if needed

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
// ✅ Mock __ENV__ before importing the component
beforeEach(() => {
  (globalThis as unknown as { __ENV__: Record<string, string> }).__ENV__ = {
    VITE_LANGUAGE_SELECT_FEATURE: '1', // Enable the feature
  };
});

describe('LangSelectButton', () => {
  it('renders the language selector when feature flag is enabled', () => {
    render(
      <TestProvider>
        <LangSelectButton />
      </TestProvider>,
    );

    expect(screen.getByTestId('language-select')).toBeInTheDocument();
    expect(screen.getByTestId('selected-flag')).toBeInTheDocument();
    expect(screen.getByTestId('dropdown-icon')).toBeInTheDocument();
  });

  it('does not render the language selector when feature flag is disabled', () => {
    (
      globalThis as unknown as { __ENV__: Record<string, string> }
    ).__ENV__.VITE_LANGUAGE_SELECT_FEATURE = '0';

    render(
      <TestProvider>
        <LangSelectButton />
      </TestProvider>,
    );

    expect(screen.queryByTestId('language-select')).not.toBeInTheDocument();
  });

  it('opens dropdown and selects another language', async () => {
    render(
      <TestProvider>
        <LangSelectButton />
      </TestProvider>,
    );

    // Click to open the dropdown
    fireEvent.mouseDown(screen.getByTestId('language-select'));

    // Wait for any language option (example: Nepali)
    const nepaliOption = await screen.findByTestId('option-ne-NP');
    expect(nepaliOption).toBeInTheDocument();

    // Select the language
    fireEvent.click(nepaliOption);

    // Expect flag to update (based on language.json)
    await waitFor(() => {
      expect(screen.getByTestId('selected-flag')).toHaveTextContent('🇳🇵'); // adjust flag
    });
  });
});
