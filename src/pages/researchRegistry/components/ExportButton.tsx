import RegistryExportButton from '@components/ExportButton';
import { useMemo } from 'react';

export default function ExportButton({
  searchParams,
}: {
  searchParams: string;
}) {
  const filename = useMemo(
    () => `research-registry-${new Date().toISOString().split('T')[0]}`,
    [],
  );

  return (
    <RegistryExportButton
      exportUrl="/protocols/about/public/export"
      searchParams={searchParams}
      filename={filename}
    />
  );
}
