import AppointmentDatePickerInput from '@pages/auth/ircRegister/ircMembership/components/appointmentDatePicker';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
// Optional: if you need to mock DatePickerInput
vi.mock('@mantine/dates', async () => {
  const actual = await vi.importActual<unknown>('@mantine/dates');
  return {
    ...(actual as object),
    DatePickerInput: ({ value, onChange, placeholder, ...props }: any) => (
      <input
        data-testid="date-picker"
        placeholder={placeholder}
        value={
          Array.isArray(value) ? value.join(', ') : value?.toString() || ''
        }
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
    ),
  };
});

describe('AppointmentDatePickerInput', () => {
  it('renders with default props', () => {
    render(
      <AppointmentDatePickerInput
        date="1"
        isRange={false}
        value={null}
        onChange={() => {}}
      />,
    );

    const input = screen.getByTestId('date-picker');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'Start Date');
  });

  it('renders range picker with correct placeholder', () => {
    render(
      <AppointmentDatePickerInput
        date="2"
        isRange={true}
        value={[null, null]}
        onChange={() => {}}
      />,
    );

    const input = screen.getByTestId('date-picker');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'Appointment Date');
  });

  it('applies disabled state', () => {
    render(
      <AppointmentDatePickerInput
        date="1"
        isRange={false}
        value={null}
        onChange={() => {}}
        disabled
      />,
    );

    const input = screen.getByTestId('date-picker');
    expect(input).toBeDisabled();
  });

  it('uses custom ID if provided', () => {
    render(
      <AppointmentDatePickerInput
        date="1"
        isRange={false}
        value={null}
        onChange={() => {}}
        id="custom-id"
      />,
    );

    const input = screen.getByTestId('date-picker');
    expect(input.id).toBe('custom-id');
  });
});
