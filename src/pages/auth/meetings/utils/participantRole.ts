const LOWERCASE_CONNECTORS = new Set(['and', 'of', 'the', 'in', 'for', 'to']);

/**
 * The API stores `participant_role` as a raw snake_case string
 * (e.g. `vice_chairperson`). Turn it into a readable label
 * (e.g. "Vice Chairperson") for display.
 */
export function formatParticipantRole(role?: string | null): string {
  if (!role) return '';

  return role
    .trim()
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word, index) => {
      // Leave existing acronyms intact: `IRFC_observer` -> "IRFC Observer".
      if (word.length > 1 && word === word.toUpperCase()) return word;

      const lower = word.toLowerCase();
      if (index > 0 && LOWERCASE_CONNECTORS.has(lower)) return lower;

      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}
