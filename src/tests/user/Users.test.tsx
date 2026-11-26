/* eslint-disable @typescript-eslint/no-unused-expressions */

import { modals } from '@mantine/modals';
import Users from '@pages/auth/users';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock Mantine modals with immediate onConfirm call
vi.mock('@mantine/modals', () => ({
  modals: {
    openConfirmModal: vi.fn(({ onConfirm }) => {
      if (onConfirm) onConfirm();
    }),
  },
}));

// Mock List component to render one user row and Actions cell
vi.mock('@components/List', () => {
  return {
    __esModule: true,
    default: (props: any) => {
      const { columns, headerBtns, title } = props;

      const user = {
        id: 1,
        first_name: 'John',
        middle_name: 'Q',
        last_name: 'Public',
        email: 'john.public@example.com',
        gender: 'Male',
        is_active: false,
      };

      const actionsCell = columns.find(
        (col: any) => col.header === 'Actions',
      )?.cell;

      return (
        <div>
          <h1>{title}</h1>
          <div>{headerBtns}</div>
          <table>
            <thead>
              <tr>
                {columns.map((col: any) => (
                  <th key={col.id || col.accessor?.toString()}>{col.header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {columns.map((col: any) => (
                  <td key={col.id || col.accessor?.toString()}>
                    {col.header === 'Actions'
                      ? actionsCell({ row: { original: user } })
                      : col.accessor
                        ? user[col.accessor as keyof typeof user]
                        : ''}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      );
    },
  };
});

// Mock Actions component rendering buttons that call onClick with mutate mock
vi.mock('@components/List/Actions', () => {
  return {
    __esModule: true,
    default: ({ actions }: any) => {
      return (
        <div>
          {actions.map((action: any) => (
            <button
              key={action.id}
              data-testid={`action-btn-${action.id}`}
              onClick={() => {
                // Provide a mocked mutate function
                action.onClick && action.onClick({ mutate: vi.fn() });
              }}
            >
              {action.tooltip}
            </button>
          ))}
        </div>
      );
    },
  };
});
let mutateMock = vi.fn();

vi.mock('@components/List/Actions', () => {
  return {
    __esModule: true,
    default: ({ actions }: any) => {
      return (
        <div>
          {actions.map((action: any) => (
            <button
              key={action.id}
              data-testid={`action-btn-${action.id}`}
              onClick={() => {
                if (action.onClick) action.onClick({ mutate: mutateMock });
              }}
            >
              {action.tooltip}
            </button>
          ))}
        </div>
      );
    },
  };
});

describe('Users component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderUsers = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Users />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  it('renders create user button with correct link and icon', () => {
    renderUsers();

    const createBtn = screen.getByRole('link', { name: /create/i });
    expect(createBtn).toBeInTheDocument();
    expect(createBtn).toHaveAttribute('href', '/auth/create-user');
    expect(createBtn.querySelector('svg')).toBeTruthy(); // IconPlus svg present
  });

  it('renders table columns with correct headers', () => {
    renderUsers();

    expect(screen.getByText(/name/i)).toBeInTheDocument();
    expect(screen.getByText(/email/i)).toBeInTheDocument();
    expect(screen.getByText(/gender/i)).toBeInTheDocument();
    expect(screen.getByText(/actions/i)).toBeInTheDocument();
  });

  it('opens confirm modal when action button clicked and calls mutate on confirm', () => {
    mutateMock = vi.fn(); // reset before test

    renderUsers();

    const actionBtn = screen.getByTestId('action-btn-activate');
    actionBtn.click();

    expect(modals.openConfirmModal).toHaveBeenCalled();
    expect(mutateMock).toHaveBeenCalledWith({ is_active: true });
  });
});
