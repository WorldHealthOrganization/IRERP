// Actions.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import Actions from '@components/List/Actions';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// Mock @hooks/useFetch
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(() => ({
    mutate: vi.fn(),
  })),
}));

// Mock react-router-dom useNavigate
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<any>('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(() => vi.fn()),
  };
});

describe('Actions Component', () => {
  // it('renders edit and delete buttons and triggers onClick', () => {
  //   const mockMutate = vi.fn();
  //   const mockClickHandler = vi.fn();

  //   const actions = [
  //     {
  //       id: 'edit1',
  //       type: 'edit',
  //       onClick: mockClickHandler,
  //       options: {
  //         url: '/edit',
  //         method: 'patch',
  //       },
  //     },
  //     {
  //       id: 'delete1',
  //       type: 'delete',
  //       onClick: mockClickHandler,
  //       options: {
  //         url: '/delete',
  //         method: 'delete',
  //       },
  //     },
  //   ];

  //   render(
  //     <TestProvider>
  //       <Actions actions={actions} />
  //     </TestProvider>,
  //   );

  //   expect(screen.getByText('Edit')).toBeInTheDocument();
  //   expect(screen.getByText('Delete')).toBeInTheDocument();

  //   fireEvent.click(screen.getByText('Edit'));
  //   fireEvent.click(screen.getByText('Delete'));

  //   expect(mockClickHandler).toHaveBeenCalledTimes(2);
  // });

  it('renders custom icon with tooltip and triggers onClick', () => {
    const mockClickHandler = vi.fn();

    const actions = [
      {
        id: 'custom1',
        type: 'custom',
        icon: <span data-testid="custom-icon">⭐</span>,
        tooltip: 'Custom action',
        onClick: mockClickHandler,
        options: {
          url: '/custom',
          method: 'post',
        },
      },
    ];

    render(
      <TestProvider>
        {/*@ts-expect-error ignore  */}
        <Actions actions={actions} />
      </TestProvider>,
    );

    const icon = screen.getByTestId('custom-icon');
    expect(icon).toBeInTheDocument();
    fireEvent.click(icon);
    expect(mockClickHandler).toHaveBeenCalledOnce();
  });

  // it('supports function-based action', () => {
  //   const mockClickHandler = vi.fn();

  //   const actions = [
  //     ({ navigate }: { navigate: ReturnType<typeof useNavigate> }) => ({
  //       id: 'fn-action',
  //       type: 'edit',
  //       onClick: mockClickHandler,
  //       options: {
  //         url: '/fn',
  //         method: 'patch',
  //       },
  //     }),
  //   ];

  //   render(
  //     <TestProvider>
  //       <Actions actions={actions} />
  //     </TestProvider>,
  //   );
  //   const editBtn = screen.getByText('Edit');
  //   expect(editBtn).toBeInTheDocument();
  //   fireEvent.click(editBtn);
  //   expect(mockClickHandler).toHaveBeenCalledOnce();
  // });
});
