import useIrc from '@hooks/useIrc';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Badge, Box, Text, useMantineTheme } from '@mantine/core';
import { IconFileInvoice } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
export default function ProofOfRegistrationFields() {
  const theme = useMantineTheme();
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });

  return (
    <>
      <Box py={'sm'}>
        {ircDetails?.data?.data?.irc_registration_document &&
          ircDetails?.data?.data?.irc_registration_document.length > 0 && (
            <Badge
              color="gray"
              bg={'white'}
              radius={8}
              leftSection={<IconFileInvoice size={16} color="blue" />}
              style={{
                cursor: 'pointer',
                borderColor: theme.colors.gray[2],
                borderWidth: '1px',
              }}
              size="lg"
              fz={'caption_s'}
              fw={500}
              c={'black'}
              tt={'none'}
              onClick={() =>
                downloadAuthFile(
                  ircDetails?.data?.data?.irc_registration_document[0]
                    ?.file as string,
                )
              }
            >
              <Text size="caption_s" fw={500} c={'black'}>
                Proof of Registration
              </Text>
            </Badge>
          )}
      </Box>
    </>
  );
}
