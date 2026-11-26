import useTranslation from '@hooks/useTranslation';
import {
  Alert,
  Badge,
  Box,
  Group,
  Paper,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconInfoCircle } from '@tabler/icons-react';
import {
  createMatcher,
  rankByAddress,
  rankByContact,
  TAddressParts,
  TContactParts,
  TSearchTarget,
} from '@utils/search.utils';
import { useMemo } from 'react';

const DEBOUNCE_MS = 400;
const MIN_NAME_LENGTH = 4;
const MIN_CONFIDENCE = 0.75;
const MAX_SUGGESTIONS = 3;

export type TInstitutionOption = TSearchTarget &
  TAddressParts & {
    /** The site's own contact details, used as a corroborating signal. */
    primaryEmail?: string;
    primaryPhone?: string;
    contactName?: string;
  };

/**
 * The manually entered institution this panel reasons about.
 *
 * Every field except `name` is optional, because the forms that host this panel
 * collect different subsets: the profile form has a full address, the research
 * site form has contact details but no location. A missing field simply removes
 * the signal it would have driven, rather than being treated as a mismatch.
 */
export type TDuplicateEntry = TAddressParts &
  TContactParts & {
    name: string;
  };

type TProps = {
  /**
   * Read on every render by the caller rather than subscribed to here.
   *
   * `useForm` re-renders the owning form on every `setFieldValue`, so a plain
   * value prop stays current without a subscription. `form.watch` is
   * deliberately avoided: it only registers a callback and never returns a
   * value, and its callback form is a hook, so it cannot be driven from an
   * effect either.
   */
  entry: TDuplicateEntry;
  options: TInstitutionOption[];
  isLocked: boolean;
  /**
   * Require a country before a name-only match may be surfaced. Defaults to true
   * because two institutions sharing a name in different countries are genuinely
   * different entities.
   *
   * Forms with no country field pass false and inherit the weaker guarantee, so
   * the trade-off is made explicitly at the call site instead of inferred from
   * the shape of the entry.
   */
  requireCountryForNameMatch?: boolean;
  onUseExisting: (value: string) => void;
};

/** Why a given existing institution was surfaced. Drives the label shown. */
type TSuggestionReason = 'name' | 'address' | 'contact';

type TSuggestion = {
  value: string;
  reason: TSuggestionReason;
};

/**
 * Advisory panel shown after a user starts a manually entered institution.
 *
 * Independent signals can surface an existing institution, and a match on any of
 * them is worth raising:
 *
 * - The name matches, which catches re-creations and typos of an institution
 *   that already exists.
 * - The address matches. A user who typed a new name at the exact address of an
 *   institution we already know has almost always entered the same organisation
 *   under a name we do not recognise — for example a local-language name, a
 *   translated name, or a name the registry spells differently. Name matching
 *   alone cannot catch these at all, which is why this is a separate signal
 *   rather than a weaker form of the same one.
 * - A site contact email or phone matches. Two unrelated hospitals do not share
 *   a contact phone number, so agreement here is close to conclusive even when
 *   the names differ entirely. A matching contact *name* is deliberately not
 *   enough on its own, because those are common enough to collide by accident.
 *
 * Name matches are listed first and each is labelled with why it appeared, so a
 * contact-only or address-only hit is never presented as though the names were
 * similar. Advisory only: this never blocks saving, because unrelated
 * institutions really can share an address.
 */
export default function DuplicateInstitutionWarning({
  entry,
  isLocked,
  onUseExisting,
  options,
  requireCountryForNameMatch = true,
}: TProps) {
  const { t } = useTranslation();

  const [debounced] = useDebouncedValue(entry, DEBOUNCE_MS);

  const matcher = useMemo(() => createMatcher(options), [options]);

  const suggestions: TSuggestion[] = useMemo(() => {
    if (isLocked) return [];

    // Name signal. Kept behind its own country gate so a bare name match cannot
    // reach across borders, unless the hosting form has no country to gate on.
    const nameIsUsable =
      debounced.name.length >= MIN_NAME_LENGTH &&
      (!requireCountryForNameMatch || !!debounced.country);
    const byName = nameIsUsable
      ? matcher
          .rank(debounced.name)
          .filter((match) => match.match.confidence >= MIN_CONFIDENCE)
          .map((match) => match.value)
      : [];

    // Address signal. `rankByAddress` requires country, state and city, so it
    // stays quiet on its own until the location is complete.
    const byAddress = rankByAddress(debounced, options).map(
      (match) => match.value,
    );

    // Contact signal. Requires an agreeing email or phone, so it stays quiet
    // until the user has actually typed one.
    const byContact = rankByContact(debounced, options).map(
      (match) => match.value,
    );

    const seen = new Set<string>();
    return [...byName, ...byContact, ...byAddress]
      .filter((value) => {
        if (seen.has(value)) return false;
        seen.add(value);
        return true;
      })
      .slice(0, MAX_SUGGESTIONS)
      .map((value) => ({
        value,
        // A dual match is reported by its strongest signal: a name match is what
        // the user will recognise, so it wins over contact or address agreement.
        reason: byName.includes(value)
          ? ('name' as const)
          : byContact.includes(value)
            ? ('contact' as const)
            : ('address' as const),
      }));
  }, [matcher, debounced, options, isLocked, requireCountryForNameMatch]);

  if (!suggestions.length) return null;

  const byValue = new Map(options.map((option) => [option.value, option]));

  return (
    <Alert color="orange" icon={<IconInfoCircle size={16} />} py="xs">
      <Stack gap={8}>
        <div>
          <Text fz="xs" fw={600}>
            {t('institution.duplicateWarning.title')}
          </Text>
          <Text fz="xs">{t('institution.duplicateWarning.description')}</Text>
        </div>
        {suggestions.map(({ value, reason }) => {
          const option = byValue.get(value);
          if (!option) return null;
          const location = [option.city, option.country]
            .filter(Boolean)
            .join(', ');

          return (
            <Paper
              key={value}
              p={8}
              radius="sm"
              bg="orange.0"
              withBorder
              data-testid="suggestion-row"
            >
              {/**
               * The whole row is the button. A nested link inside a clickable row
               * is invalid HTML and gives keyboard users two overlapping targets
               * for one action, so the row carries the single action and the
               * right-hand cluster is plain text.
               */}
              <UnstyledButton
                onClick={() => onUseExisting(value)}
                data-testid="use-existing-institution"
                w="100%"
                aria-label={
                  location ? `${option.label}, ${location}` : option.label
                }
              >
                <Group
                  gap="xs"
                  wrap="nowrap"
                  align="flex-start"
                  justify="space-between"
                  w="100%"
                >
                  {/**
                   * `flex: 1` plus `minWidth: 0` is what keeps this from
                   * collapsing. A flex item's automatic minimum size is its
                   * content width, so without `minWidth: 0` a long name cannot
                   * shrink and `lineClamp` never engages; the row instead
                   * overflows and the text renders as a clipped sliver.
                   */}
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Text fz="xs" fw={500} lineClamp={2}>
                      {option.label}
                    </Text>
                    {location ? (
                      <Text fz="xs" c="dimmed" lineClamp={1}>
                        {location}
                      </Text>
                    ) : null}
                  </Box>
                  <Group
                    gap={6}
                    wrap="nowrap"
                    align="center"
                    style={{ flexShrink: 0 }}
                  >
                    <Badge
                      size="xs"
                      variant="light"
                      color="orange"
                      data-testid="suggestion-reason"
                    >
                      {reason === 'name'
                        ? t('institution.duplicateWarning.reasonName')
                        : reason === 'contact'
                          ? t('institution.duplicateWarning.reasonContact')
                          : t('institution.duplicateWarning.reasonAddress')}
                    </Badge>
                    <Text fz="xs" fw={500} c="orange.8">
                      {t('institution.duplicateWarning.useThis')}
                    </Text>
                  </Group>
                </Group>
              </UnstyledButton>
            </Paper>
          );
        })}
      </Stack>
    </Alert>
  );
}
