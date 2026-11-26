import { IListReponse } from '@/interface/api.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { TSponser } from '@/validations/protocol/sponsorAndBudget.validation';
import useFetch from '@hooks/useFetch';
import { UseFormReturnType } from '@mantine/form';
import { useMemo } from 'react';

// Shared empty array: keeps `sponsors` referentially stable while loading.
const NO_SPONSORS: TSponser[] = [];

interface UseSponsorParams {
  form: UseFormReturnType<IProtocolForm>;
  currentIndex?: number;
}

export const useSponsor = ({ form, currentIndex }: UseSponsorParams) => {
  const { data } = useFetch<'get', IListReponse<TSponser>>(
    'protocols/sponsor-registry/?limit=all',
    'get',
  );

  const sponsors = data?.data?.results ?? NO_SPONSORS;

  const sponsorRows = form.getValues().sponsorship_budget?.sponsors ?? [];

  const selectedSponsorIds = sponsorRows
    .filter((s, idx) => {
      if (idx === currentIndex) return false;
      return s.sponsor !== '';
    })
    .map((s) => String(s.sponsor));

  const currentSponsorId =
    currentIndex !== undefined
      ? String(sponsorRows[currentIndex]?.sponsor ?? '')
      : '';

  const sponsorsOptions = useMemo(
    () =>
      sponsors
        .filter((s) => {
          const sponsorId = String(s.id);
          return (
            sponsorId === currentSponsorId ||
            !selectedSponsorIds.includes(sponsorId)
          );
        })
        .map((s) => ({
          value: String(s.id),
          label: s.name,
        })),
    [sponsors, selectedSponsorIds, currentSponsorId],
  );

  const getSponsorById = useMemo(() => {
    return sponsors.reduce<Record<string, TSponser>>((acc, spon) => {
      acc[String(spon.id)] = spon;
      return acc;
    }, {});
  }, [sponsors]);

  return {
    sponsors,
    sponsorsOptions,
    getSponsorById,
  };
};
