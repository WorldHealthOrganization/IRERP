import YearInput from '@components/Form/YearInput';
import { render, screen } from '@testing-library/react';
import { TestProvider } from '../component/TestProvider';

describe('YearInput Component', () => {
  it('renders with a value and label', () => {
    render(
      <TestProvider>
        <YearInput
          value={2024}
          label="Year of Graduation"
          placeholder="Select year"
        />
      </TestProvider>,
    );

    const input = screen.getByTestId('year-input');
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue('2024');
    expect(screen.getByText('Year of Graduation')).toBeInTheDocument();
  });

  // it('opens year picker on input click', () => {
  //   render(
  //     <TestProvider>
  //       <YearInput value={2022} />
  //     </TestProvider>,
  //   );
  //   const input = screen.getByRole('textbox');
  //   fireEvent.click(input);

  //   // Year picker shows current decade on open
  //   expect(screen.getByText('2022')).toBeInTheDocument();
  // });

  // it('calls onChange with selected year and closes popover', () => {
  //   const handleChange = vi.fn();
  //   render(
  //     <TestProvider>
  //       <YearInput value={null} onChange={handleChange} />
  //     </TestProvider>,
  //   );

  //   const input = screen.getByRole('textbox');
  //   fireEvent.click(input);

  //   // Pick a year (ensure this year exists in rendered picker)
  //   const targetYear = new Date().getFullYear();
  //   const targetYearButton = screen.getByText(targetYear.toString());
  //   fireEvent.click(targetYearButton);

  //   expect(handleChange).toHaveBeenCalledWith(targetYear);
  // });

  it('handles null value gracefully', () => {
    render(
      <TestProvider>
        <YearInput value={null} />
      </TestProvider>,
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('');
  });
});
