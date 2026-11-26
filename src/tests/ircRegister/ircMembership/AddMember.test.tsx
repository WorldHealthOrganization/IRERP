import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock ResizeObserver for Mantine components that use it
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserver;

// Mock mantine modals with spy on open and close
vi.mock('@mantine/modals', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      ...actual.modals,
      open: vi.fn(),
      close: vi.fn(),
    },
  };
});

// Mock useDebouncedValue to immediately return the input value
vi.mock('@mantine/hooks', () => ({
  useDebouncedValue: (value: any) => [value, vi.fn()],
  useLocalStorage: vi.fn(() => [null, vi.fn()]),
  useHotkeys: vi.fn(() => {}),
}));

// Mock useFetch to return fake profiles when searching
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(({ enabled }) => {
    if (!enabled) return { data: { data: { results: [] } } };
    return {
      data: {
        data: {
          results: [
            {
              id: 'user1',
              first_name: 'John',
              middle_name: 'K',
              last_name: 'Doe',
              email: 'john@example.com',
              image: 'john.jpg',
            },
            {
              id: 'user2',
              first_name: 'Jane',
              middle_name: '',
              last_name: 'Smith',
              email: 'jane@example.com',
              image: 'jane.jpg',
            },
          ],
        },
      },
    };
  }),
}));

// Mock the withForm HOC to just render the component directly for testing
vi.mock('@hocs/withForm', () => ({
  default:
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    (options: any) =>
      ({ Component }: any) =>
      (props: any) => (
        <Component
          {...props}
          form={{
            getValues: () => ({
              irc: 'irc123',
              role: 'admin',
              profile: '',
            }),
            getInputProps: (name: string) => ({
              value: name === 'role' ? 'admin' : '',
              onChange: vi.fn(),
            }),
            setValues: vi.fn(),
            resetDirty: vi.fn(),
          }}
          {...props}
        />
      ),
}));

// Mock MembershipModal to just display a div
vi.mock('./membershipModal', () => ({
  __esModule: true,
  default: () => <div>MockMembershipModal</div>,
}));

// Import modals after mocking for spy usage
import AddMember from '@pages/auth/ircRegister/ircMembership/AddMember';

describe('AddMember Component', () => {
  it('renders heading and search input', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AddMember
            members={[]}
            refetchValidation={vi.fn()}
            irc={{ id: 'irc123' } as any}
          />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText('Add New Member')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Search for users to enroll as Admin/i),
    ).toBeInTheDocument();
  });

  // it('renders profiles from search and Add Member buttons', async () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <AddMember
  //           members={[]}
  //           refetchValidation={vi.fn()}
  //           irc={{ id: 'irc123' } as any}
  //         />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   // Type in the search box
  //   const searchInput = screen.getByPlaceholderText(
  //     /Search for users to enroll as Admin/i,
  //   );
  //   fireEvent.change(searchInput, { target: { value: 'John' } });

  //   // Wait for the profiles to appear (debounce is mocked as immediate)
  //   await waitFor(() => {
  //     expect(screen.getByText('John K Doe')).toBeInTheDocument();
  //     expect(screen.getByText('john@example.com')).toBeInTheDocument();
  //     expect(screen.getByText('Add Member')).toBeInTheDocument();
  //   });
  // });

  // it('disables Add Member button if user is already a member', () => {
  //   const members = [
  //     {
  //       profile: { id: 'user1' },
  //       irc: 'irc123',
  //       role: 'admin',
  //     },
  //   ];

  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <AddMember
  //           members={members}
  //           refetchValidation={vi.fn()}
  //           irc={{ id: 'irc123' } as any}
  //         />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   // Type search that matches user1
  //   const searchInput = screen.getByPlaceholderText(
  //     /Search for users to enroll as Admin/i,
  //   );
  //   fireEvent.change(searchInput, { target: { value: 'John' } });

  //   // Wait for button to be disabled with text 'Already a member'
  //   return waitFor(() => {
  //     expect(screen.getByText('Already a member')).toBeDisabled();
  //   });
  // });

  // it('opens membership modal on Add Member button click', async () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <AddMember
  //           members={[]}
  //           refetchValidation={vi.fn()}
  //           irc={{ id: 'irc123' } as any}
  //         />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   // Type to show users
  //   const searchInput = screen.getByPlaceholderText(
  //     /Search for users to enroll as Admin/i,
  //   );
  //   fireEvent.change(searchInput, { target: { value: 'Jane' } });

  //   await waitFor(() => {
  //     expect(screen.getByText('Add Member')).toBeInTheDocument();
  //   });

  //   const addMemberBtn = screen.getByText('Add Member');
  //   fireEvent.click(addMemberBtn);

  //   expect(modals.open).toHaveBeenCalledWith(
  //     expect.objectContaining({
  //       modalId: 'membershipModal',
  //       size: 'xl',
  //       centered: true,
  //       withCloseButton: false,
  //     }),
  //   );
  // });

  // it('closes modal on close icon click', () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <AddMember
  //           members={[]}
  //           refetchValidation={vi.fn()}
  //           irc={{ id: 'irc123' } as any}
  //         />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   const closeBtn =
  //     screen.getByRole('button', { name: /close/i }) ||
  //     screen.getByRole('button');
  //   fireEvent.click(closeBtn);

  //   expect(modals.close).toHaveBeenCalledWith('add-member');
  // });
});
