import PreauthFooter from '@/layouts/preauth/preauth.footer';
import { TestProvider } from '@/tests/component/TestProvider';
import * as preAuthLayout from '@hooks/usePreAuthLayout';
import { render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

// ✅ Correct mock for LangSelectButton default export
vi.mock('@components/langSelectButton', () => ({
  default: () => <div>MockLangSelectButton</div>,
}));

describe('PreauthFooter', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // ✅ Full mock return for usePreAuthLayout
    (vi.spyOn(preAuthLayout, 'default') as unknown as Mock).mockReturnValue({
      footerRightContent: 'Mocked Footer Content',
      setFooterRightContent: vi.fn(), // avoid type warnings
    });
  });

  test('renders LangSelectButton ', () => {
    render(
      <TestProvider>
        <PreauthFooter />
      </TestProvider>,
    );
    expect(screen.getByText('MockLangSelectButton')).toBeInTheDocument();
  });
  test('renders footer content', () => {
    render(
      <TestProvider>
        <PreauthFooter />
      </TestProvider>,
    );
    expect(screen.getByText('Mocked Footer Content')).toBeInTheDocument();
  });
});
