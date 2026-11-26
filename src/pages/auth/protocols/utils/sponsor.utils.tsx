import {
  ISponsorAndBudget,
  TSponsorAndBudgetForm,
} from '@/interface/protocol.interface';
import { deepCopy } from '@utils/objectUtils';
import { UploadResponse } from '@utils/uploadFile';
import { produce } from 'immer';
import { protocolInitialValues } from '../forms/constants';

export function getSponsorValues(
  data: ISponsorAndBudget | null | undefined,
  defaultCurrency: string | undefined,
): TSponsorAndBudgetForm {
  if (!data) return protocolInitialValues.sponsorship_budget;

  // Same object, converted from the API shape to the form shape below
  return produce(
    deepCopy(data) as unknown as TSponsorAndBudgetForm,
    (draft: TSponsorAndBudgetForm) => {
      const getEmptySponsor = () => ({
        sponsor: '',
        name: '',
        address: '',
        country: '',
        state: '',
        district: '',
        estimated_budget: undefined,
        estimated_budget_currency: defaultCurrency,
        sponsor_file_not_applicable: false,
        primary_sponsor_file: [],
        not_applicable_reason: '',
      });

      const normalizedSponsors =
        Array.isArray(data.sponsors) && data.sponsors.length > 0
          ? data.sponsors
              .sort((a, b) =>
                (a.type === 'primary') === (b.type === 'primary')
                  ? 0
                  : a.type === 'primary'
                    ? -1
                    : 1,
              )
              .map((sponsor) => {
                const copy = { ...sponsor };
                if (
                  copy.local_budget_currency &&
                  copy.estimated_budget_currency &&
                  copy.local_budget_currency === copy.estimated_budget_currency
                ) {
                  copy.local_budget = undefined;
                }
                return copy;
              })
          : [getEmptySponsor()];

      draft.sponsors = normalizedSponsors;
      draft.is_secondary_sponsor = normalizedSponsors.length >= 2;

      draft.is_self_sponsored =
        typeof data.is_self_sponsored === 'boolean' && data.is_self_sponsored
          ? 'yes'
          : 'no';
    },
  );
}

export const transformSponsorValues = (sponsor: TSponsorAndBudgetForm) => {
  const sponsorCopy = deepCopy(sponsor);
  return produce(sponsorCopy, (draft) => {
    draft.sponsors =
      sponsorCopy.is_self_sponsored === 'yes' ? [] : sponsorCopy.sponsors;
    // @ts-expect-error fix later
    draft.is_self_sponsored =
      sponsorCopy.is_self_sponsored === 'yes' ? true : false;
    draft.sponsors?.map((s) => {
      const sponsorId = Number(s.sponsor);

      const isValidId = !isNaN(sponsorId);
      if (!isValidId) {
        s.sponsor = null;
      }

      if (s.estimated_budget_currency == s.local_budget_currency) {
        s.local_budget = 0;
      } else {
        s.local_budget = parseFloat(Number(s.local_budget).toFixed(2));
      }
      // ⬇️ transform file field ONLY when sponsor exists
      if (Array.isArray(s.primary_sponsor_file)) {
        s.primary_sponsor_file = s.primary_sponsor_file.map(
          (f) => (f as UploadResponse)?.id,
        );
      }
    });

    // draft.sponsors = sponsorCopy?.sponsors?.map((s) => ({
    //   ...s,
    //   primary_sponsor_file: s?.primary_sponsor_file?.map(
    //     (f) => (f as unknown as UploadResponse)?.id,
    //   ),
    // }));
  });
};
