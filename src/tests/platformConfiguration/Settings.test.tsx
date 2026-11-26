import Settings from '@pages/auth/settings/platformConfig';
import { render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
vi.mock('@pages/auth/settings/platformConfig/components/Sidebar', () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="mock-sidebar">{children}</div>
  ),
}));
vi.mock('@pages/auth/settings/platformConfig/components/Branding', () => ({
  default: () => <div data-testid="mock-branding-form">Branding Form</div>,
}));
describe('Settings Component', () => {
  const renderSettings = () => render(<Settings />);
  test('renders Sidebar', () => {
    renderSettings();
    expect(screen.getByTestId('mock-sidebar')).toBeInTheDocument();
  });
  test('renders BrandingForm', () => {
    renderSettings();
    expect(screen.getByTestId('mock-branding-form')).toBeInTheDocument();
    expect(screen.getByText('Branding Form')).toBeInTheDocument();
  });
});
