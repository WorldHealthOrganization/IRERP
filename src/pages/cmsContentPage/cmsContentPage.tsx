// src/pages/CmsContentPage.tsx

import { IListReponse } from '@/interface/api.interface';
import { TCmsPage } from '@/validations/cmsPage.validation';
import useFetch from '@hooks/useFetch';

import {
  Box,
  Divider,
  Paper,
  rem,
  ScrollArea,
  Stack,
  Title,
} from '@mantine/core';
import { useParams } from 'react-router-dom';

export const CMS_PAGE_ROUTE = '/cms/:slug';
const CmsContentPage = () => {
  const { slug } = useParams<{ slug: string }>();

  const cmsPage = useFetch<'get', IListReponse<TCmsPage>>(
    `/cms-pages/?page_type=${slug}`,
    'get',
    {},
  );

  return (
    <Paper bg="white" radius="lg" p={rem(24)}>
      <Stack h="100%" gap={0}>
        {Array.isArray(cmsPage?.data?.data?.results) &&
          cmsPage?.data?.data?.results.length > 0 &&
          cmsPage?.data?.data?.results.slice(0, 1).map((term) => (
            <Stack key={term.slug}>
              <Stack>
                <Title order={5} fw={500}>
                  {term.title === 'Terms of Use'
                    ? 'Our Terms of Service'
                    : term.title}
                </Title>
                <Divider />
              </Stack>
              <ScrollArea h={400} px={rem(4)}>
                <Stack
                  px={rem(2)}
                  py={rem(5)}
                  my={rem(5)}
                  style={{
                    paddingLeft: 'var(--mantine-spacing-md)',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    overflowX: 'auto',
                  }}
                >
                  <Box
                    fz="body_m"
                    fw={400}
                    c="dimmed"
                    dangerouslySetInnerHTML={{
                      __html: term.content || '',
                    }}
                  />
                </Stack>
              </ScrollArea>
            </Stack>
          ))}
      </Stack>
    </Paper>
  );
};

export default CmsContentPage;
