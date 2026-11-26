import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { IReviewerFilters } from '@/interface/reviewer.interface';
import FormElements from '@components/Form/Elements';
import { SearchInput } from '@components/SearchInput';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import { Flex, Stack } from '@mantine/core';
import { REVIEW_BUCKETS } from '../reviewers.constants';
import PeriodFilter from './periodFilter';
import { formatIrcName } from '@utils/irc.utils';

interface ReviewerFiltersProps {
  /** Show the IRC select (super admin only) */
  showIrcFilter?: boolean;
  /** Show the name/email search box (reviewer list only) */
  showSearch?: boolean;
  /** Show the review status select (the protocols page uses tabs instead) */
  showReviewState?: boolean;
}

// Awaiting Response, In Review, Completed, Declined (same as the cards / tabs)
const reviewStateOptions = REVIEW_BUCKETS.filter((bucket) => bucket.value).map(
  (bucket) => ({ value: bucket.value, label: bucket.label }),
);

export default function ReviewerFilters({
  showIrcFilter = false,
  showSearch = true,
  showReviewState = true,
}: ReviewerFiltersProps) {
  const { filters, setFilters } = useFilter<IReviewerFilters>();

  const ircs = useFetch<'get', IListReponse<IRC>>(
    '/irc',
    'get',
    { enabled: showIrcFilter },
    'limit=all&status=active',
  );
  const ircOptions =
    ircs.data?.data?.results?.map((irc) => ({
      value: String(irc.id),
      label: formatIrcName(irc.name, irc.district),
    })) || [];

  return (
    <Stack gap="xs" data-testid="reviewer-filters">
      {showSearch && (
        <SearchInput
          w={{ base: '100%', sm: '48%' }}
          size="xs"
          placeholder="Search reviewer by name or email"
          initialValue={filters?.search ?? ''}
          onChange={(value: string) => {
            if (value !== (filters?.search ?? ''))
              setFilters({ search: value });
          }}
        />
      )}
      <Flex gap="xs" wrap="wrap" align="center">
        {showIrcFilter && (
          <FormElements
            type="select"
            value={filters?.irc}
            placeholder="IRC"
            data={ircOptions}
            size="xs"
            searchable
            clearable
            loading={ircs.isLoading}
            onChange={(value: string) => setFilters({ irc: value })}
          />
        )}
        {showReviewState && (
          <FormElements
            type="select"
            value={filters?.review_state}
            placeholder="Review Status"
            data={reviewStateOptions}
            size="xs"
            clearable
            onChange={(value: string) => setFilters({ review_state: value })}
          />
        )}
        <PeriodFilter />
      </Flex>
    </Stack>
  );
}
