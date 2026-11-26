import { IListReponse } from '@/interface/api.interface';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import { UseFormReturnType } from '@mantine/form';
import { allProtocolsFilters } from '@pages/auth/reportsAndAnalytics/data/reports';
import { REPORTFILTERS } from '../../reports.interface';

export default function SponsorFilter({
  form,
}: {
  form: UseFormReturnType<typeof allProtocolsFilters>;
}) {
  const sponsors = useFetch<'get', IListReponse<{ id: ID; name: string }>>(
    `/protocols/sponsor-registry/?limit=all`,
    'get',
  );

  const options =
    sponsors.data?.data?.results.map((item) => ({
      value: String(item.id),
      label: item.name,
    })) || [];
  return (
    <FormElements
      type="select"
      label="Sponsorship"
      placeholder="Enter Sponsorship"
      data={options}
      {...form.getInputProps(REPORTFILTERS.SPONSORS)}
    />
  );
}
