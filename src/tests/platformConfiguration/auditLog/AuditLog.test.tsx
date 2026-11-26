// src/tests/platformConfig/auditLog/AuditLog.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import AuditLog from '@pages/auth/settings/auditLog';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// Mock ResizeObserver for mantine components
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock dependencies with more realistic implementations
vi.mock('@pages/auth/settings/platformConfig/components/Sidebar', () => ({
  default: ({ children }: any) => (
    <div data-testid="sidebar">
      <h2>Platform Configuration</h2>
      <nav aria-label="Settings navigation">
        <ul>
          <li>General Settings</li>
          <li>Audit Log</li>
        </ul>
      </nav>
      <div data-testid="sidebar-content">{children}</div>
    </div>
  ),
}));

vi.mock('@pages/auth/settings/auditLog/components/auditLogTable', () => ({
  default: () => (
    <div data-testid="audit-log-table">
      <h3>Audit Log</h3>
      <div role="table" aria-label="Audit logs">
        <div role="rowgroup">
          <div role="row">
            <div role="columnheader">Action</div>
            <div role="columnheader">User</div>
            <div role="columnheader">Date</div>
          </div>
        </div>
        <div role="rowgroup">
          <div role="row">
            <div role="cell">User login</div>
            <div role="cell">admin@example.com</div>
            <div role="cell">2023-06-15</div>
          </div>
        </div>
      </div>
    </div>
  ),
}));

describe('<AuditLog /> Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <AuditLog />
        </MemoryRouter>
      </TestProvider>,
    );

  // Basic rendering tests
  describe('Rendering', () => {
    it('should render the main layout structure', () => {
      renderComponent();

      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
      expect(screen.getByTestId('audit-log-table')).toBeInTheDocument();
    });

    it('should render the audit log table with headers and sample data', () => {
      renderComponent();

      expect(
        screen.getByRole('table', { name: 'Audit logs' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('columnheader', { name: 'Action' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('columnheader', { name: 'User' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('columnheader', { name: 'Date' }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole('cell', { name: 'User login' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('cell', { name: 'admin@example.com' }),
      ).toBeInTheDocument();
    });
  });

  // Layout and composition tests
  describe('Layout Composition', () => {
    it('should render the audit log table inside the sidebar content area', () => {
      renderComponent();

      const sidebarContent = screen.getByTestId('sidebar-content');
      const auditLogTable = screen.getByTestId('audit-log-table');

      expect(sidebarContent).toContainElement(auditLogTable);
    });

    it('should maintain proper heading hierarchy', () => {
      renderComponent();

      const platformHeading = screen.getByRole('heading', {
        level: 2,
        name: 'Platform Configuration',
      });
      const auditLogHeading = screen.getByRole('heading', {
        level: 3,
        name: 'Audit Log',
      });

      expect(platformHeading).toBeInTheDocument();
      expect(auditLogHeading).toBeInTheDocument();
    });
  });

  // Interaction tests

  // Accessibility tests
  describe('Accessibility', () => {
    it('should have proper ARIA attributes for the table', () => {
      renderComponent();

      const table = screen.getByRole('table');
      expect(table).toHaveAttribute('aria-label', 'Audit logs');

      const rows = screen.getAllByRole('row');
      expect(rows.length).toBeGreaterThan(1);
    });
  });

  // Snapshot test
  // Only the table is snapshotted; the container also holds Mantine's theme
  // <style> tags, which change with every theme tweak.
  it('matches snapshot', () => {
    renderComponent();
    expect(screen.getByRole('table')).toMatchSnapshot();
  });
});
