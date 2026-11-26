import { SortingState } from '@tanstack/react-table';

export const sortByToState = (
  sortBy?: string,
  order?: string,
): SortingState => {
  if (!sortBy || !order) {
    return [];
  }
  return [
    {
      id: sortBy,
      desc: order.toLowerCase() === 'desc',
    },
  ];
};

export const stateToSortBy = (
  sorting: SortingState,
): { sort_by?: string; order?: string } => {
  if (!sorting || sorting.length === 0) {
    return { sort_by: undefined, order: undefined };
  }
  const [sort] = sorting;
  return {
    sort_by: sort.id,
    order: sort.desc ? 'desc' : 'asc',
  };
};
