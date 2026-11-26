import { formatInstitutionName } from '@utils/irc.utils';
import { TFile } from '@/validations/misc.validation';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useIrc from '@hooks/useIrc';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Button, Divider, rem, Stack, Text } from '@mantine/core';
import { IconFileDescription } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useSearchParams } from 'react-router-dom';

export function PostApproval() {
  const [searchParams] = useSearchParams();
  const settings = usePlatformSettings();

  const ircDetails = useIrc({
    ircId: searchParams.get('id') as ID,
    options: { enabled: !!searchParams.get('id') },
  });

  return (
    <Stack data-testid="post-approval">
      {!ircDetails?.data?.data?.is_new_irc &&
        ircDetails?.data?.data?.irc_registration_document &&
        ircDetails?.data?.data?.irc_registration_document.length > 0 && (
          <Stack gap={rem(2)} mb={rem(16)}>
            <Text size="body_m" fw={600} mb={rem(6)}>
              Proof of Registration
            </Text>
            <Text size="caption_l" fw={500}>
              Upload Proof of Registration
            </Text>
            <Text c={'gray'} size="caption_m" fw={400} mb={rem(16)}>
              Upload a document that verifies your institution’s registration
              status. <br /> This ensures your institutions is eligible for
              {settings.settings?.erc_name
                ? settings.settings?.erc_name
                : 'IRC'}{' '}
              onboarding.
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
                  (
                    ircDetails?.data?.data
                      ?.irc_registration_document[0] as TFile
                  ).file as string,
                );
              }}
            >
              Proof of Registration
            </Button>
          </Stack>
        )}
      {ircDetails?.data?.data?.authority_letter &&
        ircDetails?.data?.data?.authority_letter.length > 0 && (
          <Stack gap={rem(2)}>
            <Text size="body_m" fw={600} mb={rem(6)}>
              Authority Letter Upload
            </Text>
            <Text size="caption_l" fw={500}>
              Upload Authority Letter
            </Text>
            <Text c={'gray'} size="caption_m" fw={400} mb={rem(16)}>
              <Translation
                tkey="completeIrcRegisterProfile.steps.ircDocumentsProfile.description"
                options={{
                  IRC: settings.settings?.erc_name
                    ? settings.settings?.erc_name
                    : 'IRC',
                }}
              />
            </Text>
            <Button
              leftSection={<IconFileDescription size={16} color="blue" />}
              variant="default"
              size="md"
              radius={'xl'}
              // data-testid="authority-letter"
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
                  (ircDetails?.data?.data?.authority_letter[0] as TFile)
                    .file as string,
                );
              }}
            >
              Authority Letter
            </Button>
          </Stack>
        )}
      <Divider my={rem(24)} />
      <Stack gap={rem(8)}>
        <Text size="body_m" fw={600}>
          Institution Details
        </Text>
        <Stack gap={rem(16)}>
          <Stack gap={rem(0)}>
            <Text size="caption_l" fw={500}>
              Institution name
            </Text>
            <Text size="body_s" fw={400} c={'gray'}>
              {formatInstitutionName(
                ircDetails?.data?.data?.institution?.name,
                ircDetails?.data?.data?.institution?.city,
              ) || '-'}
            </Text>
          </Stack>
          <Stack gap={rem(0)}>
            <Text size="caption_l" fw={500}>
              Legal Nature of Institution
            </Text>
            <Text size="body_s" fw={400} c={'gray'}>
              {ircDetails?.data?.data?.institution?.institute_nature
                ? normalizeSnakeCase(
                    ircDetails?.data?.data?.institution
                      ?.institute_nature as string,
                  )
                : '-'}
            </Text>
          </Stack>
          <Stack gap={rem(0)} mb={rem(8)}>
            <Text size="caption_l" fw={500}>
              Type of Institution
            </Text>
            <Text size="body_s" fw={400} c={'gray'}>
              {ircDetails?.data?.data?.institution?.institute_type_name ?? '-'}
            </Text>
          </Stack>
        </Stack>
      </Stack>
    </Stack>
  );
}
