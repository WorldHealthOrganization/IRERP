import { ComboboxItem, ComboboxParsedItem, OptionsFilter } from '@mantine/core';
import Fuse, { IFuseOptions } from 'fuse.js';

/**
 * Words that carry no identifying information in an institution name, so they
 * are dropped before token comparison. "of" and "and" are the ones that matter
 * in practice: the `&`/`and` mismatch is the single most common reason an
 * existing institution fails to surface.
 */
const STOP_WORDS = new Set(['of', 'the', 'and', 'for', 'at', 'in', 'on']);

/** Institution acronyms arrive as a bare string, but lists are convenient in tests. */
const toArray = (value?: string | string[]): string[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

/** Guards against short names set-matching each other. */
const MIN_TOKENS_FOR_SET_MATCH = 3;

/**
 * Fuzzy results are ranked below every deterministic tier so a weak typo match
 * can never displace an exact or substring match. This caps *ordering* only:
 * it must not cap confidence, or a single-character typo would never clear the
 * duplicate-detection gate, which is exactly the case this has to catch.
 */
const FUZZY_WEIGHT = 0.55;

/**
 * Fuse reports a per-match similarity that is only meaningful once several
 * patterns are compared, so the gate uses a more forgiving floor than Fuse's
 * own `threshold`.
 */
const MIN_FUZZY_CONFIDENCE = 0.6;

export const TIER_SCORES = {
  exact: 1,
  substring: 0.9,
  tokenSet: 0.8,
} as const;

export type TNormalizedText = {
  /** Lowercased, accent-free, all non-alphanumerics removed. Good for substring. */
  compact: string;
  /** Stop-words removed and deduped, order preserved. Good for set comparison. */
  tokens: string[];
  /** `tokens` joined by spaces, which is what Fuse's word tokenizer expects. */
  words: string;
};

export type TMatchScore = {
  /**
   * Ordering only. Higher sorts first; use `confidence` to decide whether a
   * match is real enough to act on.
   */
  score: number;
  /**
   * How likely this is to be the same entity, on the same 0-1 scale as
   * `score`. Fuzzy matches are ranked low but stay trustworthy here, so a typo
   * can still suppress a duplicate institution.
   */
  confidence: number;
  /** Which rule produced the score. Useful for tests and debugging. */
  tier: 'exact' | 'substring' | 'token-set' | 'fuzzy' | 'none';
};

export type TSearchTarget = {
  value: string;
  label: string;
  /**
   * Extra text searched alongside the label, e.g. an institution acronym.
   * Matched as independent alternatives, never merged into the label text.
   */
  keywords?: string | string[];
};

export type TRankedMatch = {
  value: string;
  match: TMatchScore;
};

const NO_MATCH: TMatchScore = { score: 0, confidence: 0, tier: 'none' };

/**
 * Expands `&` to `and` so "Institute & Allied" and "Institute and Allied"
 * normalize identically. This is a targeted fix rather than a general fuzzy
 * one: the two forms differ by an inserted token, which edit distance penalises
 * heavily and which users hit constantly.
 */
function expandAmpersands(value: string) {
  return value.replace(/&/g, ' and ');
}

/**
 * Two-stage normalizer.
 *
 * Stage 1 produces whitespace-separated words with diacritics stripped, so
 * stop-words remain individually removable.
 * Stage 2 collapses that to a pure alphanumeric run for substring matching.
 *
 * "St. John's Univ." -> { compact: 'stjohnsuniv', tokens: ['st', 'johns', 'univ'] }
 */
export function normalizeSearchText(value: string): TNormalizedText {
  const words = expandAmpersands(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

  const tokens = Array.from(
    new Set(words.filter((word) => !STOP_WORDS.has(word))),
  );

  return { compact: words.join(''), tokens, words: tokens.join(' ') };
}

function deterministicScore(
  query: TNormalizedText,
  target: TNormalizedText,
): TMatchScore {
  if (!query.compact || !target.compact) return NO_MATCH;

  if (query.compact === target.compact) {
    return {
      score: TIER_SCORES.exact,
      confidence: TIER_SCORES.exact,
      tier: 'exact',
    };
  }

  if (
    target.compact.includes(query.compact) ||
    query.compact.includes(target.compact)
  ) {
    return {
      score: TIER_SCORES.substring,
      confidence: TIER_SCORES.substring,
      tier: 'substring',
    };
  }

  // Requires a meaningful token count on both sides, otherwise a two-word
  // target set-equals a two-word query and every short name looks like a
  // duplicate of every other short name.
  if (
    query.tokens.length >= MIN_TOKENS_FOR_SET_MATCH &&
    target.tokens.length >= MIN_TOKENS_FOR_SET_MATCH
  ) {
    const [longer, shorter] =
      query.tokens.length >= target.tokens.length
        ? [query.tokens, target.tokens]
        : [target.tokens, query.tokens];
    const longerSet = new Set(longer);
    if (shorter.every((token) => longerSet.has(token))) {
      return {
        score: TIER_SCORES.tokenSet,
        confidence: TIER_SCORES.tokenSet,
        tier: 'token-set',
      };
    }
  }

  return NO_MATCH;
}

type TIndexEntry = {
  value: string;
  label: TNormalizedText;
  /** Acronyms etc. Matched as independent alternatives, never merged into the label. */
  aliases: TNormalizedText[];
};

/**
 * Fuse runs on the space-joined token list rather than the compacted string:
 * its bitap matcher tokenizes on word boundaries, and matching one enormous
 * keyword destroys the signal.
 *
 * `tokenize` splits the *query* into one pattern per word, so every typed word
 * has to be found in the entry. Without it Fuse treats the whole query as a
 * single pattern and one matching word is enough to call an unrelated
 * institution a match. `ignoreFieldNorm` stops Fuse from additionally
 * penalising long institution names against short queries, which is what let a
 * completely unrelated long name outrank the right one.
 */
const FUSE_OPTIONS: IFuseOptions<{ words: string }> = {
  keys: ['words'],
  threshold: 0.4,
  tokenize: /\W+/,
  ignoreLocation: true,
  ignoreFieldNorm: true,
  minMatchCharLength: 2,
  /**
   * Without this Fuse omits `score` from every result, which silently turned
   * `1 - (result.score ?? 0)` into a blanket `1.0` and made every fuzzy
   * candidate clear `MIN_FUZZY_CONFIDENCE` regardless of how far off it really
   * was. Scores are now measured, so weak typo matches are correctly rejected
   * while the gate stays meaningful.
   */
  includeScore: true,
};

const toWords = (text: TNormalizedText) => text.tokens.join(' ');

function toEntries(targets: TSearchTarget[]): TIndexEntry[] {
  return targets.map((target) => ({
    value: String(target.value),
    label: normalizeSearchText(target.label ?? ''),
    aliases: toArray(target.keywords)
      .filter(Boolean)
      .map((keyword) => normalizeSearchText(keyword)),
  }));
}

/**
 * Scores a set of search targets against one query, best first. Shared by the
 * dropdown filter and the duplicate warning panel so both rank identically.
 */
export function createMatcher(targets: TSearchTarget[]) {
  const entries = toEntries(targets);

  const fuse = new Fuse(
    entries.map((entry) => ({
      value: entry.value,
      words: toWords(entry.label),
    })),
    FUSE_OPTIONS,
  );

  /**
   * One search over the whole index, then read each entry's *own* score out of
   * the results. Scoring an entry by searching for that entry's words instead
   * would hand the single best result to every entry, making them all tie.
   */
  const fuzzyScores = (query: TNormalizedText): Map<string, number> => {
    if (!query.words) return new Map();

    return new Map(
      fuse
        .search(query.words, { limit: entries.length })
        .map((result) => [result.item.value, 1 - (result.score ?? 0)]),
    );
  };

  const score = (
    query: TNormalizedText,
    entry: TIndexEntry,
    fuzzy: Map<string, number>,
  ): TMatchScore => {
    const candidates: TMatchScore[] = [
      deterministicScore(query, entry.label),
      ...entry.aliases.map((alias) => deterministicScore(query, alias)),
    ];
    const best = candidates.reduce(
      (a, b) => (b.score > a.score ? b : a),
      NO_MATCH,
    );
    if (best.score > 0) return best;

    const confidence = fuzzy.get(entry.value);
    return confidence === undefined || confidence < MIN_FUZZY_CONFIDENCE
      ? NO_MATCH
      : { score: confidence * FUZZY_WEIGHT, confidence, tier: 'fuzzy' };
  };

  /** Best matches for `search`, highest score first. Excludes non-matches. */
  const rank = (search: string): TRankedMatch[] => {
    const query = normalizeSearchText(search);
    if (!query.compact) return [];

    const fuzzy = fuzzyScores(query);

    return entries
      .map((entry) => ({
        value: entry.value,
        match: score(query, entry, fuzzy),
      }))
      .filter((result) => result.match.confidence > 0)
      .sort((a, b) => b.match.score - a.match.score);
  };
  /**
   * Best confidence for `search`, used to decide whether an existing entry
   * matches well enough to suppress a duplicate.
   */
  const topConfidence = (search: string) =>
    rank(search)[0]?.match.confidence ?? 0;

  return { rank, topConfidence };
}

/** The location fields that together identify where an institution sits. */
const ADDRESS_KEYS = ['country', 'state', 'city'] as const;

export type TAddressParts = {
  country?: string;
  state?: string;
  city?: string;
};

export type TAddressOption = TAddressParts & {
  value: string | number;
};

export type TAddressMatch = {
  value: string;
  /**
   * Address agreement is weaker evidence than name agreement, so it sorts below
   * every name tier. Only ordering is expressed here; whether to act on an
   * address-only match is the caller's decision, because two unrelated
   * institutions can legitimately share a city.
   */
  score: number;
};

/** Sits below the weakest name tier that can still clear a gate, but above none. */
const ADDRESS_MATCH_SCORE = 0.7;

export type TContactParts = {
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
};

export type TContactOption = {
  value: string | number;
  /** Full name of the site contact, used to sharpen ranking only. */
  contactName?: string;
  primaryEmail?: string;
  primaryPhone?: string;
};

/**
 * Agreement on an email and a phone is treated as near-conclusive, so it sits
 * above address agreement. A single agreeing field is weaker than an address
 * because phone formats vary more than a city name does, but it still outranks
 * nothing: a shared site phone is far better evidence than no signal at all.
 */
const CONTACT_BOTH_SCORE = 0.75;
const CONTACT_SINGLE_SCORE = 0.6;

/** A national number is the last 10 digits once the dial code is removed. */
const PHONE_DIGITS = 10;

/**
 * Lowercased and trimmed, with the common obfuscations removed. The `@` guard
 * matters more than it looks: without it, two empty strings would compare equal
 * and every entry would appear to share a contact email.
 */
function normalizeEmail(value?: string): string {
  const email = (value ?? '').trim().toLowerCase();
  return email.includes('@') ? email : '';
}

/**
 * Reduced to the national number, ignoring formatting and the dial code.
 *
 * The phone field and the API store the same `dialCode-national` shape, but the
 * user can pick a different dial code from the one already recorded, so only the
 * national part is compared. Requiring a full 10 digits means a partially typed
 * number is treated as absent rather than as evidence.
 */
function normalizePhone(value?: string): string {
  const digits = (value ?? '').replace(/\D/g, '');
  if (digits.length < PHONE_DIGITS) return '';
  return digits.slice(-PHONE_DIGITS);
}

/** Compared token-wise so name-part ordering and spacing do not matter. */
function normalizeContactName(value?: string): string {
  return normalizeSearchText(value ?? '').words;
}

/**
 * Ranks institutions whose site contact details agree with the one being entered.
 *
 * Kept separate from `createMatcher` for the same reason `rankByAddress` is: a
 * contact phone number in the dropdown would collapse a search to whichever
 * site happens to share it, which is not what someone browsing by name wants.
 * Contact details are corroborating evidence, never a search dimension.
 *
 * Only an agreeing email or phone is treated as a match on its own. A matching
 * contact *name* is not, because those are common enough to collide by accident
 * and a false suggestion costs the user more than a missed one. A name
 * agreement is still used to raise the score of a hit that already qualified.
 */
export function rankByContact(
  query: TContactParts,
  options: TContactOption[],
): TAddressMatch[] {
  const email = normalizeEmail(query.contactEmail);
  const phone = normalizePhone(query.contactPhone);
  const name = normalizeContactName(query.contactName);

  // Nothing typed yet means nothing to corroborate.
  if (!email && !phone) return [];

  return options
    .flatMap((option) => {
      const emailAgrees =
        !!email && email === normalizeEmail(option.primaryEmail);
      const phoneAgrees =
        !!phone && phone === normalizePhone(option.primaryPhone);
      if (!emailAgrees && !phoneAgrees) return [];

      // A name agreement on top of a contact field makes the hit more likely to
      // be the same site rather than a re-used number.
      const nameAgrees =
        !!name &&
        !!option.contactName &&
        name === normalizeContactName(option.contactName);

      const both = emailAgrees && phoneAgrees;
      return [
        {
          value: String(option.value),
          score: both
            ? CONTACT_BOTH_SCORE
            : nameAgrees
              ? CONTACT_BOTH_SCORE
              : CONTACT_SINGLE_SCORE,
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
}

const normalizeAddressPart = (value?: string) =>
  normalizeSearchText(value ?? '').compact;

/**
 * Ranks institutions that sit at the same address as the one being entered.
 *
 * Kept entirely separate from `createMatcher` on purpose. The dropdown must not
 * match on location — a user typing a city expects institutions there, not one
 * institution, and searching by address there collapses a whole city's list to
 * a single row. Location is only useful as *corroborating* evidence once the
 * user has already committed to a manual entry, which is the warning panel's
 * job and nothing else's.
 *
 * All three of country, state and city must be present on both sides and agree.
 * A partial address is not evidence: plenty of countries have a single major
 * city, and requiring only that would flag every new institution in it.
 */
export function rankByAddress(
  query: TAddressParts,
  options: TAddressOption[],
): TAddressMatch[] {
  const queryParts = ADDRESS_KEYS.map((key) =>
    normalizeAddressPart(query[key]),
  );
  if (queryParts.some((part) => !part)) return [];

  return options
    .filter((option) =>
      // An option missing any part normalizes to '' and so never equals a
      // non-empty query part, which excludes it without a separate guard.
      ADDRESS_KEYS.every(
        (key, position) =>
          normalizeAddressPart(option[key]) === queryParts[position],
      ),
    )
    .map((option) => ({
      value: String(option.value),
      score: ADDRESS_MATCH_SCORE,
    }));
}

/**
 * Builds a Mantine `OptionsFilter` plus a `topConfidence` query backed by a single
 * Fuse index.
 *
 * `filter` has Mantine's exact signature so it can be handed straight to the
 * Select. `topConfidence` lets a caller suppress its "create new" option when an
 * existing entry already matches confidently.
 *
 * The `options` passed to `filter` are the ones Mantine parsed from `data`, not
 * the caller's originals, so results are returned from that set to preserve
 * grouping metadata.
 *
 * Pure: the caller is responsible for memoising on `options`.
 */
export function createFuzzyOptionFilter(options: ComboboxParsedItem[] = []) {
  const matcher = createMatcher(
    options
      .filter((option): option is ComboboxItem => 'value' in option)
      .map((option) => ({
        value: String(option.value),
        label: option.label ?? '',
      })),
  );

  const filter: OptionsFilter = ({ options: incoming, search, limit }) => {
    const query = normalizeSearchText(search ?? '');
    if (!query.compact) return incoming.slice(0, limit);

    // Mantine types `ComboboxParsedItem` as item-or-group, so narrow to the
    // leaves that actually carry a selectable value.
    const incomingByValue = new Map(
      incoming
        .filter((option): option is ComboboxItem => 'value' in option)
        .map((option) => [String(option.value), option]),
    );

    return matcher
      .rank(search)
      .flatMap((match) => {
        const option = incomingByValue.get(match.value);
        return option ? [option] : [];
      })
      .slice(0, limit);
  };

  return {
    filter,
    topConfidence: matcher.topConfidence,
    rank: matcher.rank,
  };
}
