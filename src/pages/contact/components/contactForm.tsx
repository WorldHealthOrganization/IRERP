import {
  contactForm,
  contactFormSchema,
} from '@/validations/contact.validation';
import FormElements from '@components/Form/Elements';
import { Button, Group, Stack, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { notifications } from '@mantine/notifications';

export default function ContactForm() {
  const form = useForm<contactForm>({
    mode: 'controlled',
    initialValues: {
      email: '',
      name: '',
      send_message: '',
      subject: '',
    },
    validate: zodResolver(contactFormSchema),
  });

  const handleSubmit = () => {
    notifications.show({
      title: 'Success',
      message: 'Submitted Successfully!',
      color: 'green',
    });

    form.reset();
  };
  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="xs">
        <Title order={5} fw={500}>
          Send us a feedback or a message
        </Title>

        <FormElements
          type="text"
          label="Name (Required)"
          {...form.getInputProps('name')}
          withAsterisk
        />
        <FormElements
          type="text"
          label="Email (required)"
          {...form.getInputProps('email')}
          withAsterisk
        />
        <FormElements
          type="text"
          label="Subject"
          {...form.getInputProps('subject')}
        />
        <FormElements
          type="textarea"
          label="Send Message"
          {...form.getInputProps('send_message')}
        />
        <Group justify="flex-end">
          <Button type="submit" w="fit-content">
            Submit
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
