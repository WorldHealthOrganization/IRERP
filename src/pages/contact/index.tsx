import { BRANDING } from '@/configs/branding.config';
import { Grid, Group, Paper, rem, Stack, Text } from '@mantine/core';
import { IconMailOpened, IconMapPin, IconPhoneDone } from '@tabler/icons-react';
import ContactForm from './components/contactForm';

export default function ContactUs() {
  const { address, phone, email, mapEmbedUrl } = BRANDING.contact;

  return (
    <Paper bg="white" radius="lg" p={rem(24)}>
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6 }} order={{ base: 2, sm: 1 }}>
          <Stack gap="xs" data-testid="contact-details">
            {address && (
              <Group gap="xs">
                <IconMapPin />
                <Text>{address}</Text>
              </Group>
            )}
            {phone && (
              <Group gap="xs">
                <IconPhoneDone />
                <Text>Call : {phone}</Text>
              </Group>
            )}
            {email && (
              <Group gap="xs">
                <IconMailOpened />
                <Text>Email : {email}</Text>
              </Group>
            )}
            {mapEmbedUrl && (
              <iframe
                src={mapEmbedUrl}
                title={address ?? 'Map'}
                width="100%"
                height="350px"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                data-testid="contact-map"
              />
            )}
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6 }} order={{ base: 1, sm: 2 }}>
          <ContactForm />
        </Grid.Col>
      </Grid>
    </Paper>
  );
}
