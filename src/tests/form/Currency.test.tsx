import CurrencyInput from '@components/Form/Currency';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom'; // ✅ Add this
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('CurrencyInput', () => {
  const renderComponent = (
    props: Partial<React.ComponentProps<typeof CurrencyInput>> = {},
  ) => {
    return render(
      <MemoryRouter>
        {' '}
        {/* ✅ Wrap your component tree in MemoryRouter */}
        <TestProvider>
          <CurrencyInput value="USD_100" onChange={vi.fn()} {...props} />
        </TestProvider>
      </MemoryRouter>,
    );
  };

  test('calls onChange with updated amount', () => {
    const handleChange = vi.fn();
    renderComponent({ onChange: handleChange });

    const input = screen.getByDisplayValue('100');
    fireEvent.change(input, { target: { value: '200' } });

    expect(handleChange).toHaveBeenCalledWith('USD_200');
  });

  // If you're going to test the dropdown later, it’ll now also work with router context
  // test('changes currency from USD to EUR', async () => {
  //   const handleChange = vi.fn();
  //   renderComponent({ onChange: handleChange });

  //   const select = screen.getByRole('combobox', { name: /currency/i });
  //   fireEvent.mouseDown(select);

  //   const eurOption = await screen.findByText('EUR');
  //   fireEvent.click(eurOption);

  //   expect(handleChange).toHaveBeenCalledWith('EUR_100');
  // });
});
