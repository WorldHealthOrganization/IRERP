import {
  createFuzzyOptionFilter,
  createMatcher,
  normalizeSearchText,
  rankByAddress,
  rankByContact,
  TIER_SCORES,
} from '@utils/search.utils';
import { describe, expect, it } from 'vitest';

const ANNAPURNA = 'Annapurna Neurological Institute & Allied Science';
const POKHARA = 'Pokhara Academy of Health Sciences';

const institutions = [
  { value: '1', label: ANNAPURNA, keywords: 'ANI' },
  { value: '2', label: POKHARA, keywords: 'PAHS' },
  { value: '3', label: 'Kathmandu University', keywords: 'KU' },
];

describe('normalizeSearchText', () => {
  it('expands an ampersand to the word "and"', () => {
    expect(normalizeSearchText(ANNAPURNA).compact).toBe(
      'annapurnaneurologicalinstituteandalliedscience',
    );
  });

  it('produces the same compact form for "and" and "&"', () => {
    expect(normalizeSearchText('Institute and Allied').compact).toBe(
      normalizeSearchText('Institute & Allied').compact,
    );
  });

  it('ignores symbols, spaces and punctuation', () => {
    expect(normalizeSearchText("St. John's  Univ.").compact).toBe(
      'stjohnsuniv',
    );
    expect(normalizeSearchText('  AIIMS  ').compact).toBe('aiims');
  });

  it('strips diacritics', () => {
    expect(normalizeSearchText('Hôpital Général').compact).toBe(
      'hopitalgeneral',
    );
  });

  it('drops stop-words and duplicates from tokens but keeps them in compact', () => {
    const result = normalizeSearchText(
      'Pokhara Academy of Health Sciences Pokhara',
    );
    expect(result.tokens).toEqual(['pokhara', 'academy', 'health', 'sciences']);
    expect(result.compact).toContain('of');
  });
});

describe('createMatcher', () => {
  const matcher = createMatcher(institutions);

  const top = (search: string) => matcher.rank(search)[0];

  it('finds the institution for a partial search and ranks it as a substring', () => {
    const result = top('annapurna neurological');
    expect(result?.value).toBe('1');
    expect(result?.match.tier).toBe('substring');
    expect(result?.match.score).toBe(TIER_SCORES.substring);
  });

  it('finds the institution when the user types "and" instead of "&"', () => {
    const result = top('Annapurna Neurological Institute and Allied Science');
    expect(result?.value).toBe('1');
    expect(result?.match.tier).toBe('exact');
  });

  it('finds the institution when the user repeats a word', () => {
    const result = top('Pokhara Academy of Health Sciences Pokhara');
    expect(result?.value).toBe('2');
    // High confidence, whether the repeat is caught as a substring or a
    // token set is an implementation detail; what matters is that create-new
    // gets suppressed.
    expect(result?.match.score).toBeGreaterThanOrEqual(TIER_SCORES.tokenSet);
  });

  it('is case-insensitive', () => {
    expect(top('POKHARA academy of health SCIENCES')?.value).toBe('2');
  });

  it('tolerates a spelling mistake via the fuzzy tier', () => {
    const result = top('Pokhara Academy of Health Scinces');
    expect(result?.value).toBe('2');
    expect(result?.match.tier).toBe('fuzzy');
  });

  it('keeps a typo match confident enough to act on, while ranking it last', () => {
    // A fuzzy match must stay below an exact match in ordering, but a single
    // wrong character still has to clear the duplicate gate, otherwise the
    // whole point of typo tolerance is lost.
    const exact = top('Kathmandu University');
    const typo = top('Kathmandu Unversity');

    expect(exact?.match.tier).toBe('exact');
    expect(typo?.value).toBe('3');
    expect(typo?.match.tier).toBe('fuzzy');
    expect(typo?.match.score).toBeLessThan(exact?.match.score ?? 0);
    expect(typo?.match.confidence).toBeGreaterThanOrEqual(0.75);
  });

  it('matches on acronyms', () => {
    expect(top('PAHS')?.value).toBe('2');
  });

  it('ranks an exact match above a fuzzy one', () => {
    const result = top('Kathmandu University');
    expect(result?.value).toBe('3');
    expect(result?.match.tier).toBe('exact');
  });

  it('returns nothing for an unrelated name', () => {
    expect(matcher.rank('completely unrelated place name here')).toEqual([]);
    expect(matcher.topConfidence('completely unrelated place name here')).toBe(
      0,
    );
  });

  it('returns nothing for an empty search', () => {
    expect(matcher.rank('')).toEqual([]);
    expect(matcher.rank('   ')).toEqual([]);
  });

  it('does not set-match short names against each other', () => {
    // Two-token names must never reach the token-set tier (0.8), which is high
    // enough to suppress create-new and would make every short institution look
    // like a duplicate of every other short one. A weak fuzzy match is fine.
    const short = createMatcher([
      { value: 'a', label: 'Red Cross' },
      { value: 'b', label: 'Blue Cross' },
    ]);
    const ranked = short.rank('Red Cross');
    expect(ranked[0]).toMatchObject({ value: 'a', match: { tier: 'exact' } });
    for (const result of ranked) {
      expect(result.match.tier).not.toBe('token-set');
    }
  });

  it('reports measured fuzzy confidence rather than a flat 1.0', () => {
    // Regression guard: `FUSE_OPTIONS` once omitted `includeScore`, so
    // `result.score` was undefined and every fuzzy candidate scored 1.0. Real
    // scores mean a genuinely distant name can be rejected.
    const result = top('Pokhara Academy of Health Scinces');
    expect(result?.match.tier).toBe('fuzzy');
    expect(result?.match.confidence).toBeLessThan(1);
    expect(result?.match.confidence).toBeGreaterThan(0.9);
  });

  it('still surfaces a near-miss short name (known false positive)', () => {
    // Known limitation, pinned deliberately so a future change to the fuzzy
    // gate notices it. "Red Cross" and "Blue Cross" share the token "cross",
    // which Fuse scores at 0.778 — above the 0.75 duplicate gate, so the
    // advisory will still mention Blue Cross. Fixing this needs a guard on
    // shared-token coverage, not a different threshold.
    const short = createMatcher([
      { value: 'a', label: 'Red Cross' },
      { value: 'b', label: 'Blue Cross' },
    ]);
    const blue = short.rank('Red Cross').find((r) => r.value === 'b');
    expect(blue?.match.tier).toBe('fuzzy');
    expect(blue?.match.confidence).toBeGreaterThanOrEqual(0.75);
  });
});

describe('rankByAddress', () => {
  const KATHMANDU = {
    value: '10',
    country: 'Nepal',
    state: 'Bagmati',
    city: 'Kathmandu',
  };
  const POKHARA = {
    value: '20',
    country: 'Nepal',
    state: 'Gandaki',
    city: 'Pokhara',
  };
  // Deliberately the same city and state as Kathmandu, different country.
  const INDIA = {
    value: '30',
    country: 'India',
    state: 'Bagmati',
    city: 'Kathmandu',
  };
  const options = [KATHMANDU, POKHARA, INDIA];

  const query = {
    country: 'Nepal',
    state: 'Bagmati',
    city: 'Kathmandu',
  };

  it('matches only when country, state and city all agree', () => {
    expect(rankByAddress(query, options).map((m) => m.value)).toEqual(['10']);
  });

  it('treats country, state and city as independently required', () => {
    // Each of these is missing one required part and must not match, otherwise
    // a single-country dataset would flag every institution in the country.
    expect(
      rankByAddress({ country: 'Nepal', state: 'Bagmati' }, options),
    ).toEqual([]);
    expect(
      rankByAddress({ country: 'Nepal', city: 'Kathmandu' }, options),
    ).toEqual([]);
    expect(
      rankByAddress({ state: 'Bagmati', city: 'Kathmandu' }, options),
    ).toEqual([]);
  });

  it('requires the option to have all three parts too', () => {
    const partial = [{ value: '99', country: 'Nepal', state: 'Bagmati' }];
    expect(rankByAddress(query, partial)).toEqual([]);
  });

  it('ignores case, spacing and diacritics', () => {
    expect(
      rankByAddress(
        { country: 'nepal', state: ' BAGMATI ', city: 'kathmandu' },
        [
          {
            value: '10',
            country: 'Népal',
            state: 'bagmati',
            city: 'Kathmandu',
          },
        ],
      ).map((m) => m.value),
    ).toEqual(['10']);
  });

  it('does not match a different city in the same state and country', () => {
    expect(rankByAddress({ ...query, city: 'Lalitpur' }, options)).toEqual([]);
  });

  it('ranks address matches below every name tier', () => {
    const [match] = rankByAddress(query, options);
    expect(match.score).toBeLessThan(TIER_SCORES.tokenSet);
  });

  it('returns nothing for an empty query or empty options', () => {
    expect(rankByAddress({}, options)).toEqual([]);
    expect(rankByAddress(query, [])).toEqual([]);
  });
});

describe('createFuzzyOptionFilter', () => {
  const { filter, topConfidence } = createFuzzyOptionFilter(
    institutions.map(({ value, label }) => ({ value, label })),
  );

  const run = (search: string) =>
    filter({ options: institutions, search, limit: 10 }).map(
      (option) => (option as { value: string }).value,
    );

  it('returns every option when there is no search', () => {
    expect(
      filter({ options: institutions, search: '', limit: 10 }),
    ).toHaveLength(3);
  });

  it('returns the matching option for each reported scenario', () => {
    expect(run('annapurna neurological')).toEqual(['1']);
    expect(run('Annapurna Neurological Institute and Allied Science')).toEqual([
      '1',
    ]);
    expect(run('Pokhara Academy of Health Sciences Pokhara')).toEqual(['2']);
  });

  it('excludes non-matching options', () => {
    expect(run('pokhara')).toEqual(['2']);
  });

  it('respects the limit', () => {
    expect(
      filter({ options: institutions, search: 'a', limit: 1 }),
    ).toHaveLength(1);
  });

  it('reports a top confidence high enough to suppress create-new', () => {
    expect(topConfidence('annapurna neurological')).toBeGreaterThanOrEqual(
      0.75,
    );
    expect(
      topConfidence('Annapurna Neurological Institute and Allied Science'),
    ).toBe(1);
    expect(
      topConfidence('Pokhara Academy of Health Sciences Pokhara'),
    ).toBeGreaterThanOrEqual(0.75);
  });

  it('reports a top confidence low enough to allow create-new for a novel name', () => {
    expect(topConfidence('Brand New Private Medical College')).toBeLessThan(
      0.75,
    );
  });
});

describe('rankByContact', () => {
  const OPTIONS = [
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

  const values = (
    query: Parameters<typeof rankByContact>[0],
    options = OPTIONS,
  ) => rankByContact(query, options).map((match) => match.value);

  it('matches on an agreeing email', () => {
    expect(values({ contactEmail: 'site@dhulikhel.example.edu' })).toEqual([
      '10',
    ]);
  });

  it('matches on an agreeing phone', () => {
    expect(values({ contactPhone: '977-9800000003' })).toEqual(['10']);
  });

  it('matches a phone regardless of how it is formatted', () => {
    // The user can type spaces, brackets or dashes that the stored value does
    // not have, so only the digits are compared.
    expect(values({ contactPhone: '977 98000 00003' })).toEqual(['10']);
    expect(values({ contactPhone: '(977) 98000-00003' })).toEqual(['10']);
    expect(values({ contactPhone: '+977.98000.00003' })).toEqual(['10']);
  });

  it('matches a phone typed with a different dial code', () => {
    // The dial code the user picks is not part of the identity of the number, so
    // only the national part is compared.
    expect(values({ contactPhone: '01-9800000003' })).toEqual(['10']);
  });

  it('ignores email casing and surrounding whitespace', () => {
    expect(values({ contactEmail: '  SITE@Dhulikhel.EXAMPLE.EDU ' })).toEqual([
      '10',
    ]);
  });

  it('does not match on a contact name alone', () => {
    // Common enough to collide by accident, and a false suggestion costs the
    // user more than a missed one.
    expect(values({ contactName: 'Bina Adhikari' })).toEqual([]);
  });

  it('does not treat a partial phone as a match', () => {
    expect(values({ contactPhone: '9812' })).toEqual([]);
  });

  it('does not treat a partially typed email as a match', () => {
    expect(values({ contactEmail: 'site@' })).toEqual([]);
  });

  it('stays quiet when neither an email nor a phone is typed', () => {
    expect(values({ contactName: 'Bina Adhikari' })).toEqual([]);
    expect(values({})).toEqual([]);
  });

  it('ignores a contact name that only appears on one side', () => {
    expect(
      values({
        contactEmail: 'site@dhulikhel.example.edu',
        contactName: 'Nobody',
      }),
    ).toEqual(['10']);
  });

  it('scores an agreeing email and phone above a single agreeing field', () => {
    const both = rankByContact(
      {
        contactEmail: 'site@dhulikhel.example.edu',
        contactPhone: '977-9800000003',
      },
      OPTIONS,
    );
    const single = rankByContact(
      { contactEmail: 'site@dhulikhel.example.edu' },
      OPTIONS,
    );

    expect(both[0].score).toBeGreaterThan(single[0].score);
  });

  it('scores a contact hit below a name tier but above nothing', () => {
    const hit = rankByContact(
      { contactEmail: 'site@dhulikhel.example.edu' },
      OPTIONS,
    )[0].score;

    expect(hit).toBeLessThan(TIER_SCORES.tokenSet);
    expect(hit).toBeGreaterThan(0);
  });

  it('ranks a site above one that only agrees on a phone', () => {
    const ranked = rankByContact(
      {
        contactEmail: 'site@dhulikhel.example.edu',
        contactPhone: '977-9800000002',
      },
      OPTIONS,
    );

    // '10' agrees on both fields, '11' only on the phone.
    expect(ranked.map((match) => match.value)).toEqual(['10', '11']);
  });

  it('excludes options that carry no contact details at all', () => {
    // Only the value is needed: the panel resolves the label from its own
    // options, so `rankByContact` does not read one.
    const ranked = rankByContact(
      { contactEmail: 'site@dhulikhel.example.edu' },
      [{ value: '12' }],
    );

    expect(ranked).toEqual([]);
  });

  it('does not match two empty contact fields against each other', () => {
    // Without the `@` guard on emails, every blank option would agree.
    const ranked = rankByContact({ contactEmail: '' }, [{ value: '13' }]);

    expect(ranked).toEqual([]);
  });
});
