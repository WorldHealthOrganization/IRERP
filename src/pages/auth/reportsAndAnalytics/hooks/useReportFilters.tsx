import useFilter from '@hooks/useFilter';
import queryGenerator from '@utils/queryGenerator';
import { useMemo, useRef } from 'react';
import { allProtocolsFilters } from '../data/reports';

export default function useReportFilters() {
  const defaultQuery = useMemo(() => allProtocolsFilters, []);

  const isSyncingFromUrl = useRef(false);
  const useFilterReturnValues = useFilter({
    defaultQuery,
  });

  const query = queryGenerator(useFilterReturnValues.filters);

  return {
    ...useFilterReturnValues,
    defaultQuery,
    isSyncingFromUrl,
    query,
  };
}
