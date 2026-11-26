import theme from '@/theme';
import ProfileAvatar from '@components/profile/viewProfile';
import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, vi } from 'vitest';
import { TestProvider } from './component/TestProvider';

// ✅ Define mockNavigate before mocking
const mockNavigate = vi.fn();

// ✅ Mock useNavigate properly
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('ProfileAvatar component', () => {
  const defaultProps = {
    name: 'John Doe',
    userId: '123',
    color: 'blue',
  };

  const renderComponent = (props = {}) =>
    render(
      <MantineProvider theme={theme}>
        <TestProvider>
          <MemoryRouter>
            <ProfileAvatar {...defaultProps} {...props} />
          </MemoryRouter>
        </TestProvider>
      </MantineProvider>,
    );

  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('renders wrapper group', () => {
    renderComponent();
    expect(screen.getByTestId('profile-avatar-wrapper')).toBeInTheDocument();
  });

  test('renders avatar with initials', () => {
    renderComponent();
    expect(screen.getByTestId('profile-avatar')).toBeInTheDocument();
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  test('renders name container group', () => {
    renderComponent();
    expect(
      screen.getByTestId('profile-avatar-name-container'),
    ).toBeInTheDocument();
  });

  test('renders detailsSlot if provided', () => {
    renderComponent({
      detailsSlot: <div data-testid="custom-detail">Details</div>,
    });
    expect(screen.getByTestId('profile-avatar-details')).toBeInTheDocument();
    expect(screen.getByText('Details')).toBeInTheDocument();
  });

  test('calls redirect on click when mode is redirect', () => {
    renderComponent();
    fireEvent.click(screen.getByTestId('profile-avatar-wrapper'));
    expect(mockNavigate).toHaveBeenCalledWith('/auth/user/profile?id=123');
  });

  test('calls onOpenModal on click when mode is modal', () => {
    const onOpenModal = vi.fn();
    renderComponent({ mode: 'modal', onOpenModal });
    fireEvent.click(screen.getByTestId('profile-avatar-wrapper'));
    expect(onOpenModal).toHaveBeenCalledWith('123');
  });

  test('does nothing when disabled', () => {
    const onOpenModal = vi.fn();
    renderComponent({ mode: 'modal', onOpenModal, disabled: true });
    fireEvent.click(screen.getByTestId('profile-avatar-wrapper'));
    expect(onOpenModal).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('renders additionalNameElement if provided', () => {
    renderComponent({
      additionalNameElement: <span data-testid="extra-name">🌟</span>,
    });
    expect(screen.getByTestId('extra-name')).toBeInTheDocument();
  });
});
