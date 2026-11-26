import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import { UseFormReturnType } from '@mantine/form';
import { allProtocolsFilters } from '@pages/auth/reportsAndAnalytics/data/reports';
import { formatIrcName } from '@utils/irc.utils';

export default function IrcFilter({
  form,
  label,
  id,
  isInline,
}: {
  form: UseFormReturnType<typeof allProtocolsFilters>;
  label?: string;
  id: string;
  isInline?: boolean;
}) {
  const ircs = useFetch<'get', IListReponse<IRC>>(
    '/irc',
    'get',
    {},
    `limit=all&status=active`,
  );
  const ircOptions =
    ircs.data?.data?.results?.map((irc) => ({
      value: String(irc.id),
      label: formatIrcName(irc.name, irc.district),
    })) || [];
  return (
    <FormElements
      label={label}
      placeholder="Select IRCs"
      type="select"
      size={isInline ? 'sm' : 'md'}
      data={ircOptions}
      {...form.getInputProps(id)}
    />
  );
}
