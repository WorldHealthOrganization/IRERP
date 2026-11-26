import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { DropdownType } from '@/interface/dropdown.interface';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useFetch from '@hooks/useFetch';
import { useMemo } from 'react';
import { formatIrcName } from '@utils/irc.utils';

const ID_BASED_FILTER_KEYS = new Set([
  'assigned_irc',
  'site_ircs',
  'irc_name',
  'sponsors',
  'research_domain',
  'research_area',
]);

export default function useFilterLabels() {
  const ircs = useFetch<'get', IListReponse<IRC>>(
    '/irc',
    'get',
    {},
    'limit=all&status=active',
  );

  const sponsors = useFetch<'get', IListReponse<{ id: ID; name: string }>>(
    '/protocols/sponsor-registry/',
    'get',
    {},
    'limit=all',
  );

  const [researchDomains] = useDropdownOptions({
    type: DropdownType.RESEARCH_DOMAIN,
  });

  const [researchAreas] = useDropdownOptions({
    type: DropdownType.RESEARCH_AREA,
  });

  const labelMaps = useMemo(() => {
    const ircMap: Record<string, string> = {};
    ircs.data?.data?.results?.forEach((irc) => {
      ircMap[String(irc.id)] = formatIrcName(irc.name, irc.district);
    });

    const sponsorMap: Record<string, string> = {};
    sponsors.data?.data?.results?.forEach((s) => {
      sponsorMap[String(s.id)] = s.name;
    });

    const domainMap: Record<string, string> = {};
    researchDomains.forEach((d) => {
      domainMap[d.value] = d.label;
    });

    const areaMap: Record<string, string> = {};
    researchAreas.forEach((a) => {
      areaMap[a.value] = a.label;
    });

    return { ircMap, sponsorMap, domainMap, areaMap };
  }, [
    ircs.data?.data?.results,
    sponsors.data?.data?.results,
    researchDomains,
    researchAreas,
  ]);

  const resolveFilterLabel = useMemo(() => {
    return (key: string, value: string): string | null => {
      switch (key) {
        case 'assigned_irc':
        case 'site_ircs':
        case 'irc_name':
          return labelMaps.ircMap[value] || null;
        case 'sponsors':
          return labelMaps.sponsorMap[value] || null;
        case 'research_domain':
          return labelMaps.domainMap[value] || null;
        case 'research_area':
          return labelMaps.areaMap[value] || null;
        default:
          return null;
      }
    };
  }, [labelMaps]);

  return {
    resolveFilterLabel,
    isIdBasedFilter: (key: string) => ID_BASED_FILTER_KEYS.has(key),
  };
}
