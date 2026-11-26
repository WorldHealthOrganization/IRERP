import {
  ComboboxData,
  ComboboxItem,
  ComboboxParsedItem,
  OptionsFilter,
  Select as MantineSelect,
  SelectProps,
} from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import {
  buildNewOption,
  defaultComboboxProps,
  defaultScrollAreaProps,
  isNewValue,
  renderNewOption,
  renderPlainOption,
  startsWithNewValue,
  stripNewValuePrefix,
} from './selectConstants';

export type FuzzySelectProps = SelectProps & {
  /**
   * Mantine `OptionsFilter`. Receives every option plus the current search
   * string and returns the ranked, filtered list. This is where all search
   * behaviour lives, so fuzzy matching is just a matter of passing a different
   * filter.
   */
  filterOptions?: OptionsFilter;
  /**
   * Returns the "create this new entry" option for a given search string, or
   * `null` to omit it. Returning `null` is how a caller suppresses creation
   * when an existing option already matches confidently.
   */
  createOption?: (search: string) => ComboboxItem | null;
  /** Called with the typed text when a created option is chosen. */
  onCreate?: (search: string) => void;
  /** Called after every selection, created or existing. */
  onAfterSelect?: (value: string | null, option: ComboboxItem) => void;
};

/**
 * Select with pluggable search ranking and opt-in "create new entry" support.
 *
 * Distinct from the default `Select`: filtering is delegated entirely to
 * Mantine's `filter` prop instead of a local copy of the data, so results
 * cannot be reset out from under an in-progress search when the caller passes a
 * freshly built `data` array.
 */
export default function FuzzySelect({
  createOption,
  filterOptions,
  onAfterSelect,
  onChange,
  onCreate,
  renderOption,
  ...rest
}: FuzzySelectProps) {
  const [search, setSearch] = useState('');
  /**
   * Mantine resolves a selected value by looking it up in `data`. A created
   * entry is a bare string that matches no option, so without this it renders
   * as a blank selection.
   */
  const [createdOption, setCreatedOption] = useState<ComboboxItem | null>(null);
  const createdValue = useRef<string | null>(null);

  const handleValueChange = (value: string | null, option: ComboboxItem) => {
    if (value && startsWithNewValue(value)) {
      const created = stripNewValuePrefix(value);
      createdValue.current = created;
      setCreatedOption(buildNewOption(created));
      onChange?.(created, option);
      onCreate?.(created);
    } else {
      onChange?.(value, option);
    }
    onAfterSelect?.(value, option);
  };

  useEffect(() => {
    setSearch('');
    // The value update that follows this component's own creation is not an
    // external change, so the pending entry has to survive it. Clearing on that
    // update would drop the option Mantine needs to resolve the selection and
    // leave the input blank.
    if (rest.value !== createdValue.current) {
      createdValue.current = null;
      setCreatedOption(null);
    }
  }, [rest.value]);

  const createItem = search ? createOption?.(search) : null;

  /**
   * The create option and the pending created entry are not part of the
   * caller's data, so a caller's filter built over its own options would
   * discard both. They are kept out of ranking and passed through instead.
   */
  const synthetic = new Set(
    [createdOption, createItem]
      .map((option) => option?.value)
      .filter((value): value is string => typeof value === 'string'),
  );

  const filter: OptionsFilter = ({ options, search: searchValue, limit }) => {
    // Mantine types a parsed option as item-or-group; only the item leaves
    // carry a selectable value, so narrowing keeps the rest of the data intact.
    const isSynthetic = (option: ComboboxParsedItem) =>
      'value' in option && synthetic.has(String(option.value));

    const rankable = options.filter((option) => !isSynthetic(option));
    const passthrough = options.filter(isSynthetic);

    const ranked = filterOptions
      ? filterOptions({ options: rankable, search: searchValue, limit })
      : rankable.slice(0, limit);

    if (passthrough.length === 0) return ranked;
    if (limit > 0 && ranked.length >= limit) {
      return [...ranked.slice(0, limit - passthrough.length), ...passthrough];
    }
    return [...ranked, ...passthrough];
  };

  const data: ComboboxData = [
    ...(rest.data ?? []),
    ...(createdOption ? [createdOption] : []),
    ...(createItem ? [createItem] : []),
  ];

  const defaultRenderOption = ({ option }: { option: ComboboxItem }) =>
    isNewValue(option.value)
      ? renderNewOption({ option })
      : renderPlainOption({ option });

  return (
    <MantineSelect
      searchable
      clearable
      {...rest}
      scrollAreaProps={{
        ...defaultScrollAreaProps,
        ...rest.scrollAreaProps,
      }}
      comboboxProps={{
        width: 'target',
        ...defaultComboboxProps,
        ...rest.comboboxProps,
      }}
      data={data}
      value={rest.value ?? null}
      /*
       * `searchValue` is deliberately not passed. Mantine falls back to
       * `selectedOption.label` for the closed input, and pinning it to `''`
       * would render an existing selection as a blank field.
       */
      onSearchChange={setSearch}
      onChange={handleValueChange}
      filter={filter}
      renderOption={renderOption ?? defaultRenderOption}
    />
  );
}
