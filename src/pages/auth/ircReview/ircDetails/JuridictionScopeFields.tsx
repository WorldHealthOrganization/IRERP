import useIrc from '@hooks/useIrc';
import { Anchor, rem, Stack, Text } from '@mantine/core';
import normalizeCamelCase from '@utils/normalizeCamelCase';
import { useParams } from 'react-router-dom';

const JuridictionScopeFields = () => {
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  // if (ircDetails?.data?.data?.juridiction_scope === 'institution') return;

  return (
    <>
      <Stack gap={rem(4)} p={rem(0)}>
        <Stack gap={rem(2)} mb={rem(16)}>
          <Text size="caption_l" fw={500}>
            Juridiction Scope
          </Text>
          <Text c="gray" size="body_s" fw={400}>
            {ircDetails?.data?.data?.juridiction_scope
              ? normalizeCamelCase(ircDetails?.data?.data?.juridiction_scope)
              : '-'}
          </Text>
        </Stack>
        {ircDetails?.data?.data?.juridiction_scope === 'department' && (
          <>
            <Stack gap={rem(2)} mb={rem(16)}>
              <Text size="caption_l" fw={500}>
                Department Name
              </Text>
              <Text c="gray" size="body_s" fw={400}>
                {ircDetails?.data?.data?.juridiction_department_name ?? '-'}
              </Text>
            </Stack>
            <Stack gap={rem(2)}>
              <Text size="caption_l" fw={500}>
                Juridiction Department URL
              </Text>

              <Anchor
                c="dimmed"
                fw={400}
                size="body_s"
                underline={
                  ircDetails?.data?.data?.juridiction_department_url
                    ? 'always'
                    : 'never'
                }
                style={{
                  textWrap: 'wrap',
                  wordBreak: 'break-word',
                  ...(!ircDetails?.data?.data?.juridiction_department_url && {
                    cursor: 'unset',
                  }),
                }}
                {...(ircDetails?.data?.data?.juridiction_department_url && {
                  target: '_blank',
                  href:
                    ircDetails?.data?.data?.juridiction_department_url || '-',
                })}
              >
                {ircDetails?.data?.data?.juridiction_department_url
                  ? ircDetails?.data?.data?.juridiction_department_url
                  : '-'}
              </Anchor>
            </Stack>
          </>
        )}
      </Stack>
    </>
  );
};

export default JuridictionScopeFields;
