// RemoveMemberButton.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import RemoveMemberButton from '@pages/auth/protocols/forms/components/researchTeamsComponents/components/RemoveMemberButton';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

describe('RemoveMemberButton', () => {
  const renderComponent = (props = {}) => {
    const defaultProps = {
      handleRemove: vi.fn(),
    };

    return render(
      <TestProvider>
        <RemoveMemberButton {...defaultProps} {...props} />
      </TestProvider>,
    );
  };

  test('renders remove button with icon', () => {
    const mockHandleRemove = vi.fn();

    renderComponent({ handleRemove: mockHandleRemove });

    // Check if button is rendered
    const button = screen.getByRole('button');
    expect(button).toBeInTheDocument();

    // Check if X icon is present
    expect(button.querySelector('svg')).toBeInTheDocument();
  });

  test('calls handleRemove when clicked', () => {
    const mockHandleRemove = vi.fn();

    renderComponent({ handleRemove: mockHandleRemove });

    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(mockHandleRemove).toHaveBeenCalledTimes(1);
  });

  test('is positioned with flex justify-end', () => {
    const mockHandleRemove = vi.fn();

    renderComponent({ handleRemove: mockHandleRemove });

    const flexContainer = screen.getByRole('button').parentElement;
    expect(flexContainer).toHaveStyle('justify-content: flex-end');
  });

  test('handles multiple clicks', () => {
    const mockHandleRemove = vi.fn();

    renderComponent({ handleRemove: mockHandleRemove });

    const button = screen.getByRole('button');

    // Click multiple times
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);

    expect(mockHandleRemove).toHaveBeenCalledTimes(3);
  });
});
