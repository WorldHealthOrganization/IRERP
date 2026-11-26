import FuzzySelect from '@components/Form/FuzzySelect';
import { ComboboxItem, MantineProvider } from '@mantine/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createFuzzyOptionFilter } from '@utils/search.utils';

const DATA: ComboboxItem[] = [
  { value: '1', label: 'Annapurna Neurological Institute & Allied Science' },
  { value: '2', label: 'Pokhara Academy of Health Sciences' },
];

const createOption = (search: string): ComboboxItem | null =>
  search ? { value: `NEW:${search}`, label: `+ Create "${search}"` } : null;

const options = () =>
  screen.queryAllByRole('option').map((option) => option.textContent);

const openDropdown = (placeholder = 'Search institution') => {
  const input = screen.getByPlaceholderText(placeholder);
  fireEvent.click(input);
  return input;
};

const search = (value: string, placeholder = 'Search institution') =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), {
    target: { value },
  });

/**
 * `fireEvent` rather than `user-event`: a single `user.click` in this jsdom
 * setup costs roughly two minutes, and the dropdown renders synchronously, so
 * there is nothing asynchronous to await.
 */
const renderSelect = (
  props: Partial<React.ComponentProps<typeof FuzzySelect>> = {},
) => {
  const { filter } = createFuzzyOptionFilter(DATA);
  render(
    <MantineProvider>
      <FuzzySelect
        placeholder="Search institution"
        data={DATA}
        filterOptions={filter}
        createOption={createOption}
        {...props}
      />
    </MantineProvider>,
  );
};

const inputValue = (placeholder = 'Search institution') =>
  (screen.getByPlaceholderText(placeholder) as HTMLInputElement).value;

describe('FuzzySelect', () => {
  it('resolves the selected value to its label', () => {
    renderSelect({ value: '2' });
    expect(inputValue()).toBe('Pokhara Academy of Health Sciences');
  });

  it('offers the create option when nothing matches', () => {
    renderSelect();
    openDropdown();
    search('Brand New Medical College');

    expect(options()).toEqual(['+ Create "Brand New Medical College"']);
  });

  it('keeps the create option alongside matched options', () => {
    renderSelect();
    openDropdown();
    search('pokhara academy of health sciences extra');

    expect(options()).toEqual([
      'Pokhara Academy of Health Sciences',
      '+ Create "pokhara academy of health sciences extra"',
    ]);
  });

  it('reports a created entry as the raw typed name, not the prefixed value', () => {
    const onChange = vi.fn();
    const onCreate = vi.fn();
    renderSelect({ onChange, onCreate });

    openDropdown();
    search('Brand New Medical College');
    fireEvent.click(screen.getByText('+ Create "Brand New Medical College"'));

    expect(onChange).toHaveBeenCalledWith(
      'Brand New Medical College',
      expect.anything(),
    );
    expect(onCreate).toHaveBeenCalledWith('Brand New Medical College');
  });

  it('keeps a created entry visible as the selection after the value updates', () => {
    // A controlled wrapper, so the value round-trips the moment an entry is
    // created. That update must not discard the option Mantine resolves the
    // selection against, or the input renders blank.
    const Controlled = () => {
      const [value, setValue] = useState<string | null>(null);
      const { filter } = createFuzzyOptionFilter(DATA);
      return (
        <MantineProvider>
          <FuzzySelect
            placeholder="Search institution"
            data={DATA}
            value={value}
            onChange={setValue}
            filterOptions={filter}
            createOption={createOption}
          />
        </MantineProvider>
      );
    };
    render(<Controlled />);

    openDropdown();
    search('Brand New Medical College');
    fireEvent.click(screen.getByText('+ Create "Brand New Medical College"'));

    expect(inputValue()).toBe('Brand New Medical College');
  });

  it('passes an existing selection through unchanged', () => {
    const onChange = vi.fn();
    const onAfterSelect = vi.fn();
    renderSelect({ onChange, onAfterSelect });

    openDropdown();
    search('pokhara');
    fireEvent.click(screen.getByText('Pokhara Academy of Health Sciences'));

    expect(onChange).toHaveBeenCalledWith(
      '2',
      expect.objectContaining({ value: '2' }),
    );
    expect(onAfterSelect).toHaveBeenCalledWith('2', expect.anything());
  });

  it('falls back to the caller data when no filter is supplied', () => {
    render(
      <MantineProvider>
        <FuzzySelect placeholder="Search institution" data={DATA} />
      </MantineProvider>,
    );

    openDropdown();
    expect(options()).toHaveLength(DATA.length);
  });
});
