import authorityLetterSample from '@/assets/authority-letter-sample.docx';
import useTranslation from '@hooks/useTranslation';
import { Anchor, Box, Group, Paper, Text, ThemeIcon, rem } from '@mantine/core';
import { IconDownload } from '@tabler/icons-react';

const AuthorityLetterSampleDownload = () => {
  const { t } = useTranslation();

  return (
    <Paper
      p="sm"
      radius="md"
      withBorder
      style={(theme) => ({
        borderColor: 'var(--mantine-color-blue-3)',
        backgroundColor: 'var(--mantine-color-blue-0)',
        transition: 'all 0.2s ease',
        ':hover': {
          backgroundColor: 'var(--mantine-color-blue-1)',
          borderColor: theme.colors.blue[5],
          boxShadow: '0px 2px 12px var(--mantine-color-blue-1)',
        },
      })}
      mb={rem(22)}
    >
      <Group gap="md" align="center" wrap="nowrap">
        <ThemeIcon variant="light" color="blue" radius="md" size="lg">
          <IconDownload size={18} />
        </ThemeIcon>
        <Box style={{ flex: 1 }}>
          <Text fz="caption_l" fw={600} lh="lg">
            {t('completeIrcRegister.authorityLetterSample')}
          </Text>
          <Text fz="caption_m" fw={400} c="gray">
            {t('completeIrcRegister.authorityLetterSampleDescription')}
          </Text>
        </Box>
        <Anchor
          href={authorityLetterSample}
          download="Authority Letter Sample.docx"
          data-testid="authority-letter-sample-download"
          underline="always"
          style={{ textDecorationColor: 'var(--mantine-color-blue-6)' }}
          c="blue"
          display="block"
        >
          <Text
            fz="caption_m"
            fw={600}
            c="blue"
            style={{ whiteSpace: 'nowrap' }}
          >
            {t('completeIrcRegister.downloadSample')}
          </Text>
        </Anchor>
      </Group>
    </Paper>
  );
};

export default AuthorityLetterSampleDownload;
