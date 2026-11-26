import useFilter from '@hooks/useFilter';
import { useEffect, useMemo, useState } from 'react';
import { AssignReviewerFilter } from '../../assignReviewer.interface';
import AssignReviewerModalFilter from './AssignReviewerModalFilter';
import AssignReviewerModalTable from './AssignReviewerModalTable';
import AssignReviewerModalTabs from './AssignReviewerModalTabs';

export default function AssignReviewerModalBody({
  reportId,
}: {
  reportId?: ID;
}) {
  const [selectedType, setSelectedType] = useState<'irc' | 'external'>('irc');

  const defaultQuery = useMemo<AssignReviewerFilter>(
    () => ({
      search: '',
      technical_expertise: '',
    }),
    [],
  );
  const { filters, setFilters, resetFilters } = useFilter<AssignReviewerFilter>(
    {
      defaultQuery,
    },
  );

  useEffect(() => {
    return () => {
      resetFilters();
    };
  }, []);

  const canShowAssignReviewerModalTable =
    selectedType === 'irc' || selectedType === 'external';

  return (
    <>
      <AssignReviewerModalTabs
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        resetFilters={resetFilters}
      />
      {selectedType === 'external' && (
        <AssignReviewerModalFilter filters={filters} setFilters={setFilters} />
      )}

      {canShowAssignReviewerModalTable && (
        <AssignReviewerModalTable
          selectedType={selectedType}
          filters={filters}
          reportId={reportId}
        />
      )}
    </>
  );
}
