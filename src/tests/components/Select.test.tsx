import Select from '@components/Form/Select';
import {
  buildNewOption,
  isNewValue,
  NEW_VALUE_PREFIX,
  startsWithNewValue,
  stripNewValuePrefix,
} from '@components/Form/selectConstants';
import { ComboboxData, MantineProvider } from '@mantine/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const DATA: ComboboxData = [
  { value: '1', label: 'Annapurna Neurological Institute' },
  { value: '2', label: 'Pokhara Academy of Health Sciences' },
];

const options = () =>
  screen.queryAllByRole('option').map((option) => option.textContent);

const renderSelect = (
  props: Partial<React.ComponentProps<typeof Select>> = {},
) => {
  render(
    <MantineProvider>
      <Select placeholder="Search" data={DATA} {...props} />
    </MantineProvider>,
  );
  const input = screen.getByPlaceholderText('Search');
  return input;
};

describe('selectConstants', () => {
  it('recognises a new value by its prefix', () => {
    expect(NEW_VALUE_PREFIX).toBe('NEW:');
    expect(startsWithNewValue(`NEW:Foo`)).toBe(true);
    expect(startsWithNewValue('Foo')).toBe(false);
    expect(isNewValue(`NEW:Foo`)).toBe(true);
    expect(isNewValue('Foo')).toBe(false);
  });

  it('strips the prefix back off', () => {
    expect(stripNewValuePrefix('NEW:Foo')).toBe('Foo');
    expect(buildNewOption('Foo')).toEqual({ value: 'Foo', label: 'Foo' });
  });
});

/**
 * Regression cover for the shared `Select`: 49 files depend on it, and it was
 * refactored to source its defaults from `selectConstants`. The fuzzy matching
 * lives in `FuzzySelect`; this component's substring behaviour must not change.
 */
describe('Select', () => {
  it('lists all options when opened', () => {
    const input = renderSelect();
    fireEvent.click(input);

    expect(options()).toHaveLength(DATA.length);
  });

  it('filters options by substring, case-insensitively', () => {
    // Substring filtering is part of the creatable path; without `creatable`
    // the input is not searchable at all.
    const input = renderSelect({ creatable: true });
    fireEvent.click(input);
    fireEvent.change(input, { target: { value: 'POKHARA' } });

    // The add option is offered unconditionally, even though an option already
    // matched. Offering to create a near-duplicate is the behaviour FuzzySelect
    // replaces with its confidence gate, so it is pinned here deliberately.
    expect(options()).toEqual([
      'Pokhara Academy of Health Sciences',
      'Add: POKHARA',
    ]);
  });

  it('is not searchable without creatable', () => {
    const input = renderSelect();
    fireEvent.click(input);
    fireEvent.change(input, { target: { value: 'POKHARA' } });

    expect(options()).toHaveLength(DATA.length);
  });

  it('resolves the selected value to its label', () => {
    renderSelect({ value: '2' });

    expect(
      (screen.getByPlaceholderText('Search') as HTMLInputElement).value,
    ).toBe('Pokhara Academy of Health Sciences');
  });

  it('reports a plain selection unchanged', () => {
    const onChange = vi.fn();
    const onAfterSelect = vi.fn();
    const input = renderSelect({ onChange, onAfterSelect });

    fireEvent.click(input);
    fireEvent.change(input, { target: { value: 'pokhara' } });
    fireEvent.click(screen.getByText('Pokhara Academy of Health Sciences'));

    expect(onChange).toHaveBeenCalledWith('2', expect.anything());
    expect(onAfterSelect).toHaveBeenCalledWith('2', expect.anything());
  });

  it('offers an add option for a name that matches nothing', () => {
    const input = renderSelect({ creatable: true });
    fireEvent.click(input);
    fireEvent.change(input, { target: { value: 'Brand New College' } });

    expect(options()).toEqual(['Add: Brand New College']);
  });

  it('does not offer an add option for a name that already exists', () => {
    const input = renderSelect({ creatable: true });
    fireEvent.click(input);
    fireEvent.change(input, {
      target: { value: 'Pokhara Academy of Health Sciences' },
    });

    expect(options()).toEqual(['Pokhara Academy of Health Sciences']);
  });

  it('reports a created entry as the raw typed name', () => {
    const onChange = vi.fn();
    const input = renderSelect({ creatable: true, onChange });

    fireEvent.click(input);
    fireEvent.change(input, { target: { value: 'Brand New College' } });
    fireEvent.click(screen.getByText('Add: Brand New College'));

    expect(onChange).toHaveBeenCalledWith(
      'Brand New College',
      expect.anything(),
    );
  });
});
