import { IListReponse } from '@/interface/api.interface';
import { TechExpertise } from '@/validations/expertise.validations';
import MultiSelectWithCheckbox from '@components/MultiSelectWithCheckbox';
import { SearchInput } from '@components/SearchInput';
import useFetch from '@hooks/useFetch';
import { Button, Flex, useMantineTheme } from '@mantine/core';
import { IconFilter2 } from '@tabler/icons-react';
import { useMemo, useState } from 'react';
import { AssignReviewerFilter } from '../../assignReviewer.interface';

interface AssignReviewerModalFilter {
  filters: AssignReviewerFilter;
  setFilters: (filters: Partial<AssignReviewerFilter>) => void;
}
export default function AssignReviewerModalFilter({
  filters,
  setFilters,
}: AssignReviewerModalFilter) {
  const theme = useMantineTheme();

  const technicalExpertiseQuery = useFetch<'get', IListReponse<TechExpertise>>(
    '/technical-expertises',
    'get',
    { enabled: true },
    `limit=all`,
  );

  const tech_expertise_options = useMemo(
    () =>
      technicalExpertiseQuery.data?.data.results?.map((tech) => ({
        label: tech.name,
        value: String(tech.id),
      })) ?? [],
    [technicalExpertiseQuery.data?.data.results],
  );

  const [searchText, setSearchText] = useState(filters.search || '');
  const [technicalExpertise, setTechnicalExpertise] = useState(
    filters.technical_expertise || '',
  );

  const handleSearch = () => {
    setFilters({
      search: searchText,
      technical_expertise: technicalExpertise,
    });
  };

  return (
    <Flex gap="sm" direction="row" wrap="wrap" align="center">
      <SearchInput
        size="sm"
        w="40%"
        onChange={setSearchText}
        placeholder="Search for users..."
      />

      <MultiSelectWithCheckbox
        checkboxProps={{ color: 'blue.5' }}
        c={theme.colors?.red[5]}
        leftSection={<IconFilter2 size={14} />}
        size="sm"
        w={'30%'}
        data={tech_expertise_options}
        scrollAreaProps={{
          scrollbarSize: 10,
          scrollbars: 'y',
          type: 'always',
        }}
        placeholder="Technical Expertise"
        classNames={{
          inputField: 'w-9 overflow-x-auto max-h-[40px] overflow-y-auto',
        }}
        clearable
        searchable
        value={technicalExpertise ? technicalExpertise.split(',') : []}
        onChange={(values) => setTechnicalExpertise(values.join(','))}
      />

      <Button size="sm" onClick={handleSearch}>
        Search
      </Button>
    </Flex>
  );
}
