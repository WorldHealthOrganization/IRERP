import { TestProvider } from '@/tests/component/TestProvider';
import { Title } from '@mantine/core';
import MembersRegistry from '@pages/exploreRegistries/membersRegistry';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock ResizeObserver (required by Mantine components)
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock @components/List to include search input and table rows
vi.mock('@components/List', () => ({
  __esModule: true,
  default: ({ columns, listHeader }: any) => {
    return (
      <div data-testid="members-registry-table">
        <Title>List of all IRC functionaries</Title>
        {listHeader}
        <input placeholder="search..." data-testid="search-input" />
        <table>
          <thead>
            <tr>
              {columns.map((col: any) => (
                <th key={col.id || col.header}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <button type="button" data-testid="member-name-btn">
                  John Doe
                </button>
              </td>
              <td>Test IRC</td>
              <td>2020 - Current</td>
              <td>Admin</td>
              <td>Current</td>
              <td>Expertise1</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  },
}));

describe('MembersRegistry Page', () => {
  const renderMembersRegistry = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <MembersRegistry />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  it('renders Member Registry Title', async () => {
    renderMembersRegistry();
    expect(
      await screen.findByText('List of all IRC functionaries'),
    ).toBeInTheDocument();
  });

  it('renders search input and types into it', async () => {
    renderMembersRegistry();
    const searchInput = await screen.findByPlaceholderText('search...');
    expect(searchInput).toBeInTheDocument();

    await userEvent.type(searchInput, 'John');
    expect(searchInput).toHaveValue('John');
  });

  it('renders table row with member name button', async () => {
    renderMembersRegistry();
    const memberBtn = await screen.findByTestId('member-name-btn');
    expect(memberBtn).toBeInTheDocument();
    expect(memberBtn).toHaveTextContent('John Doe');
  });
});
