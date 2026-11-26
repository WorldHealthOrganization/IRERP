import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useIrc from '@hooks/useIrc';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Button, Divider, rem, Stack, Text } from '@mantine/core';
import { IconFileDescription } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';

const PostApproval = () => {
  const [searchParams] = useSearchParams();
  const ircDetails = useIrc({
    ircId: searchParams.get('id') as ID,
    options: { enabled: !!searchParams.get('id') },
  });
  const documents = ircDetails?.data?.data?.supporting_document;
  const settings = usePlatformSettings();

  return (
    <>
      <Stack gap={24}>
        {Array.isArray(documents?.commitment_letter) &&
          documents?.commitment_letter.length > 0 && (
            <Stack gap={rem(2)}>
              <Text size="caption_l" fw={500}>
                Commitment Letter
              </Text>
              <Text c={'gray'} size="caption_m" fw={400} mb={rem(6)}>
                Upload a signed letter from your institution’s head
                confirmingauthorization for the creation or onboarding of this
                IRC.
              </Text>
              <Button
                leftSection={<IconFileDescription size={16} color="blue" />}
                variant="default"
                size="md"
                radius={'xl'}
                fw={500}
                fs={'caption_l'}
                style={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  border: '1px solid var(--mantine-color-blue-3)',
                  boxShadow: `0px 0px 5px var(--mantine-color-blue-2)`,
                }}
                ta={'start'}
                onClick={() => {
                  downloadAuthFile(
                    documents?.commitment_letter[0]?.file as string,
                  );
                }}
              >
                Uploaded File
              </Button>
            </Stack>
          )}
        {ircDetails?.data?.data?.is_new_irc &&
          Array.isArray(documents?.payment_proof) &&
          documents?.payment_proof.length > 0 && (
            <Stack gap={rem(2)}>
              <Text size="caption_l" fw={500}>
                Upload Payment Proof
              </Text>
              <Text c={'gray'} size="caption_m" fw={400} mb={rem(6)}>
                <Translation
                  tkey="postApproval.text"
                  options={{
                    IRC: settings.settings?.erc_name
                      ? settings.settings?.erc_name
                      : 'IRC',
                  }}
                />
              </Text>
              {documents?.payment_proof.map((item, index) => (
                <Button
                  key={index}
                  leftSection={<IconFileDescription size={16} color="blue" />}
                  variant="default"
                  size="md"
                  radius={'xl'}
                  fw={500}
                  fs={'caption_l'}
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-start',
                    border: '1px solid var(--mantine-color-blue-3)',
                    boxShadow: `0px 0px 5px var(--mantine-color-blue-2)`,
                  }}
                  ta={'start'}
                  onClick={() => {
                    downloadAuthFile(item?.file as string);
                  }}
                >
                  Uploaded File
                </Button>
              ))}
            </Stack>
          )}
      </Stack>
      <Divider my={rem(24)} />
    </>
  );
};

export default PostApproval;
