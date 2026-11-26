import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DuplicateInstitutionWarning, {
  TDuplicateEntry,
  TInstitutionOption,
} from '@components/Institution/DuplicateInstitutionWarning';

const DEBOUNCE_MS = 400;

const OPTIONS: TInstitutionOption[] = [
  {
    value: '1',
    label: 'Annapurna Neurological Institute & Allied Science',
    city: 'Pokhara',
    state: 'Gandaki',
    country: 'Nepal',
  },
  {
    value: '2',
    label: 'Pokhara Academy of Health Sciences',
    city: 'Pokhara',
    state: 'Gandaki',
    country: 'Nepal',
  },
  {
    value: '3',
    label: 'Kathmandu University',
    city: 'Dhulikhel',
    state: 'Bagmati',
    country: 'Nepal',
  },
];

const REASON_NAME = 'institution.duplicateWarning.reasonName';
const REASON_ADDRESS = 'institution.duplicateWarning.reasonAddress';
const REASON_CONTACT = 'institution.duplicateWarning.reasonContact';

const emptyEntry: TDuplicateEntry = { name: '' };

/**
 * Sites with no location, matching the research site form's shape. The names
 * deliberately share no token with any fixture, so nothing here can be reached
 * by name matching and a suggestion can only come from the contact signal.
 */
const CONTACT_OPTIONS: TInstitutionOption[] = [
  {
    value: '10',
    label: 'Dhulikhel Health Institute',
    primaryEmail: 'site@dhulikhel.example.edu',
    primaryPhone: '977-9800000003',
    contactName: 'Bina Adhikari',
  },
  {
    value: '11',
    label: 'Lumbini Medical College',
    primaryEmail: 'admin@lumbini.example.edu',
    primaryPhone: '977-9800000002',
    contactName: 'Ramesh Thapa',
  },
];

/**
 * The panel takes the entry as a plain prop, mirroring how a real form drives it:
 * a re-render with new values. State is therefore the honest harness, and
 * `setEntry` below is the equivalent of the user typing into a field.
 */
const Host = ({
  entry,
  onUseExisting,
  isLocked = false,
  requireCountryForNameMatch,
  options = OPTIONS,
}: {
  entry: TDuplicateEntry;
  onUseExisting: (value: string) => void;
  isLocked?: boolean;
  requireCountryForNameMatch?: boolean;
  options?: TInstitutionOption[];
}) => (
  <MantineProvider>
    <DuplicateInstitutionWarning
      entry={entry}
      isLocked={isLocked}
      options={options}
      requireCountryForNameMatch={requireCountryForNameMatch}
      onUseExisting={onUseExisting}
    />
  </MantineProvider>
);

/**
 * Exposes a setter so a test can drive the entry after mount, which is how the
 * real component is used: the entry starts empty and is filled in field by field.
 * A harness that only ever seeds a complete entry can never catch a panel that
 * only works on the first render.
 */
const InteractiveHost = ({
  onReady,
  isLocked = false,
  requireCountryForNameMatch,
  options = OPTIONS,
}: {
  onReady: (setEntry: (entry: TDuplicateEntry) => void) => void;
  isLocked?: boolean;
  requireCountryForNameMatch?: boolean;
  options?: TInstitutionOption[];
}) => {
  const [entry, setEntry] = useState<TDuplicateEntry>(emptyEntry);
  onReady(setEntry);

  return (
    <MantineProvider>
      <DuplicateInstitutionWarning
        entry={entry}
        isLocked={isLocked}
        options={options}
        requireCountryForNameMatch={requireCountryForNameMatch}
        onUseExisting={vi.fn()}
      />
    </MantineProvider>
  );
};

/**
 * Drives the panel the way a user does: type a name, then fill the rest.
 * `useDebouncedValue` debounces on an object, so every update restarts the timer
 * and the panel only settles once the entry stops changing.
 */
const typeEntry = (
  setEntry: (entry: TDuplicateEntry) => void,
  entry: TDuplicateEntry,
) => {
  // Two separate acts on purpose: the debounce timer is scheduled in an effect,
  // so advancing the clock before the re-render has flushed would fire nothing.
  act(() => {
    setEntry(entry);
  });
  act(() => {
    vi.advanceTimersByTime(DEBOUNCE_MS);
  });
};

/**
 * No timer plumbing is needed: `useDebouncedValue` returns its initial value on
 * the first render, so a fully seeded entry is visible immediately.
 */
const setup = (
  entry: TDuplicateEntry,
  isLocked = false,
  requireCountryForNameMatch?: boolean,
  options?: TInstitutionOption[],
) => {
  const onUseExisting = vi.fn();
  render(
    <Host
      entry={entry}
      onUseExisting={onUseExisting}
      isLocked={isLocked}
      requireCountryForNameMatch={requireCountryForNameMatch}
      options={options}
    />,
  );
  return { onUseExisting };
};

const panel = () => screen.queryAllByTestId('use-existing-institution');

describe('DuplicateInstitutionWarning', () => {
  it('flags a manually entered name that duplicates an existing institution', () => {
    setup({ name: 'Kathmandu University', country: 'Nepal' });

    expect(panel()).toHaveLength(1);
    expect(screen.getByText(/Kathmandu University/)).toBeInTheDocument();
  });

  it('flags a duplicated name the user misspelled', () => {
    setup({ name: 'Kathmandu Unversity', country: 'Nepal' });

    expect(panel()).toHaveLength(1);
  });

  it('flags a duplicate that differs only by an ampersand', () => {
    setup({
      name: 'Annapurna Neurological Institute and Allied Science',
      country: 'Nepal',
    });

    expect(panel()).toHaveLength(1);
  });

  it('flags a duplicate the user repeated a word in', () => {
    setup({
      name: 'Pokhara Academy of Health Sciences Pokhara',
      country: 'Nepal',
    });

    expect(panel()).toHaveLength(1);
  });

  it('reads the typed name from institution_name as well as institution', () => {
    setup({ name: 'Kathmandu University', country: 'Nepal' });

    expect(panel()).toHaveLength(1);
  });

  it('stays hidden for a genuinely new name', () => {
    setup({ name: 'Zzzz Qqqq Xxxx Yyyy', country: 'Nepal' });

    expect(panel()).toHaveLength(0);
  });

  it('stays hidden until a country is chosen', () => {
    setup({ name: 'Kathmandu University' });

    expect(panel()).toHaveLength(0);
  });

  it('stays hidden for a name too short to judge', () => {
    setup({ name: 'IISc', country: 'Nepal' });

    expect(panel()).toHaveLength(0);
  });

  it('stays hidden while the field is locked', () => {
    setup({ name: 'Kathmandu University', country: 'Nepal' }, true);

    expect(panel()).toHaveLength(0);
  });

  it('offers a link that selects the existing institution', () => {
    const { onUseExisting } = setup({
      name: 'Kathmandu University',
      country: 'Nepal',
    });

    fireEvent.click(screen.getByTestId('use-existing-institution'));
    expect(onUseExisting).toHaveBeenCalledWith('3');
  });

  it('shows the location of the existing institution', () => {
    setup({ name: 'Kathmandu University', country: 'Nepal' });

    expect(screen.getByText(/Dhulikhel, Nepal/)).toBeInTheDocument();
  });
});

describe('DuplicateInstitutionWarning address matching', () => {
  // The reported case: a new name typed at the address of an institution the
  // platform already knows. Name matching can never catch this on its own, so
  // the name is deliberately one that shares no token with any fixture.
  const NEW_NAME_AT_KNOWN_ADDRESS = {
    name: 'Gandaki Provincial Medical Academy',
    country: 'Nepal',
    state: 'Gandaki',
    city: 'Pokhara',
  };

  it('flags an existing institution at the same address under a different name', () => {
    setup(NEW_NAME_AT_KNOWN_ADDRESS);

    expect(panel()).toHaveLength(2);
    expect(
      screen.getByText(/Annapurna Neurological Institute/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Pokhara Academy of Health Sciences/),
    ).toBeInTheDocument();
  });

  it('labels an address-only match as a same-address hit, not a name match', () => {
    setup(NEW_NAME_AT_KNOWN_ADDRESS);

    expect(screen.getAllByTestId('suggestion-reason')).toHaveLength(2);
    for (const reason of screen.getAllByTestId('suggestion-reason')) {
      expect(reason).toHaveTextContent(REASON_ADDRESS);
    }
    expect(screen.queryByText(REASON_NAME)).not.toBeInTheDocument();
  });

  it('stays quiet when only a country is chosen', () => {
    setup({ ...NEW_NAME_AT_KNOWN_ADDRESS, state: undefined, city: undefined });

    expect(panel()).toHaveLength(0);
  });

  it('stays quiet while the city is still missing', () => {
    setup({ ...NEW_NAME_AT_KNOWN_ADDRESS, city: undefined });

    expect(panel()).toHaveLength(0);
  });

  it('appears once all three address parts are supplied', () => {
    setup(NEW_NAME_AT_KNOWN_ADDRESS);

    expect(panel()).toHaveLength(2);
  });

  it('stays quiet for a new institution at an address we do not know', () => {
    setup({
      ...NEW_NAME_AT_KNOWN_ADDRESS,
      state: 'Koshi',
      city: 'Biratnagar',
    });

    expect(panel()).toHaveLength(0);
  });

  it('reports a name match as a name match even when the address also agrees', () => {
    setup({
      name: 'Kathmandu University',
      country: 'Nepal',
      state: 'Bagmati',
      city: 'Dhulikhel',
    });

    expect(panel()).toHaveLength(1);
    expect(screen.getByTestId('suggestion-reason')).toHaveTextContent(
      REASON_NAME,
    );
  });

  it('lists a name match above address-only matches', () => {
    setup({
      name: 'Kathmandu University',
      country: 'Nepal',
      state: 'Gandaki',
      city: 'Pokhara',
    });

    // 'Kathmandu University' is a name match; the two Pokhara institutions are
    // address-only. All three fit under the cap, so the ordering is observable.
    const reasons = screen.getAllByTestId('suggestion-reason');
    expect(reasons).toHaveLength(3);
    expect(reasons[0]).toHaveTextContent(REASON_NAME);
    expect(reasons[1]).toHaveTextContent(REASON_ADDRESS);
    expect(reasons[2]).toHaveTextContent(REASON_ADDRESS);
  });

  it('shows a single row when one institution matches on both name and address', () => {
    setup({
      name: 'Pokhara Academy of Health Sciences',
      country: 'Nepal',
      state: 'Gandaki',
      city: 'Pokhara',
    });

    // It must not be listed twice, once per signal.
    expect(panel()).toHaveLength(2);
    expect(
      screen.getAllByText(/Pokhara Academy of Health Sciences/),
    ).toHaveLength(1);
    expect(
      screen
        .getByText(/Pokhara Academy of Health Sciences/)
        .closest('[data-testid="suggestion-row"]'),
    ).toHaveTextContent(REASON_NAME);
  });

  it('keeps the name, location and action on one readable row', () => {
    // Regression guard for a collapsed layout: the name, the location and the
    // action were once siblings in a nowrap flex row, which squeezed the name
    // to a clipped sliver because it had no `minWidth: 0` to let it shrink.
    setup({ name: 'Kathmandu University', country: 'Nepal' });

    const row = screen.getByTestId('suggestion-row');
    expect(row).toHaveTextContent('Kathmandu University');
    expect(row).toHaveTextContent('Dhulikhel, Nepal');
    expect(row).toHaveTextContent('institution.duplicateWarning.useThis');
  });

  it('makes the whole row the action rather than nesting a link inside it', () => {
    // A link inside a clickable row is invalid HTML and gives keyboard users
    // two overlapping targets for one action.
    const { onUseExisting } = setup({
      name: 'Kathmandu University',
      country: 'Nepal',
    });

    const action = screen.getByTestId('use-existing-institution');
    expect(action).toContainElement(screen.getByText('Kathmandu University'));
    expect(action.querySelectorAll('a')).toHaveLength(0);

    fireEvent.click(action);
    expect(onUseExisting).toHaveBeenCalledTimes(1);
    expect(onUseExisting).toHaveBeenCalledWith('3');
  });
});

describe('DuplicateInstitutionWarning after mount', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const mount = (
    requireCountryForNameMatch?: boolean,
    options?: TInstitutionOption[],
  ) => {
    let setEntry!: (entry: TDuplicateEntry) => void;
    render(
      <InteractiveHost
        onReady={(s) => (setEntry = s)}
        requireCountryForNameMatch={requireCountryForNameMatch}
        options={options}
      />,
    );
    return () => setEntry;
  };

  it('surfaces an address match entered after the form mounts', () => {
    const getEntry = mount();
    expect(panel()).toHaveLength(0);

    typeEntry(getEntry(), {
      name: 'Patan Academy of Health Sciences',
      country: 'Nepal',
      state: 'Gandaki',
      city: 'Pokhara',
    });

    expect(panel()).toHaveLength(2);
  });

  it('waits for the debounce to settle before showing anything', () => {
    const getEntry = mount();

    act(() => {
      getEntry()({
        name: 'Patan Academy of Health Sciences',
        country: 'Nepal',
        state: 'Gandaki',
        city: 'Pokhara',
      });
    });
    expect(panel()).toHaveLength(0);

    act(() => {
      vi.advanceTimersByTime(DEBOUNCE_MS);
    });
    expect(panel()).toHaveLength(2);
  });

  it('surfaces a name match on a form that has no country field', () => {
    // The research site form has no location at all, so it opts out of the
    // country gate rather than losing the name signal entirely.
    const getEntry = mount(false);
    expect(panel()).toHaveLength(0);

    typeEntry(getEntry(), { name: 'Kathmandu University' });

    expect(panel()).toHaveLength(1);
  });

  it('keeps the country gate when the form has no country to offer', () => {
    const getEntry = mount();
    expect(panel()).toHaveLength(0);

    typeEntry(getEntry(), { name: 'Kathmandu University' });

    expect(panel()).toHaveLength(0);
  });

  it('surfaces a contact match entered after the form mounts', () => {
    const getEntry = mount(false, CONTACT_OPTIONS);
    expect(panel()).toHaveLength(0);

    typeEntry(getEntry(), {
      name: 'Some Unrelated Research Site',
      contactEmail: 'site@dhulikhel.example.edu',
    });

    expect(panel()).toHaveLength(1);
    expect(screen.getByTestId('suggestion-reason')).toHaveTextContent(
      REASON_CONTACT,
    );
  });
});
