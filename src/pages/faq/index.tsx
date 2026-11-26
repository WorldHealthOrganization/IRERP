import {
  Accordion,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { useAppBrandingData } from '@hooks/useAppBrandingData';

export default function FAQs() {
  const { brandingData } = useAppBrandingData();
  const portalName = brandingData?.portal_name || 'the portal';
  const organization = brandingData?.nhrc_name || 'the organisation';

  const FAQ_DATA = [
    {
      question: `What is ${portalName}?`,
      answer: `${portalName} is a centralized digital platform that allows researchers to submit, track, and manage research protocols efficiently. It also supports ethical review, clinical trials, and multi-site studies.`,
    },
    {
      question: 'Who can use the portal?',
      answer:
        'Researchers, principal investigators, institutions, and review committee members involved in health research can use the portal.',
    },
    {
      question: 'What types of research can be submitted?',
      answer:
        'The portal supports all types of health research, including clinical trials, observational studies, and multi-site research projects.',
    },
    {
      question: 'How do I submit a research protocol?',
      answer:
        'Researchers can register on the portal, complete their profile, and submit protocols online following the step-by-step submission process.',
    },
    {
      question: 'Can I track the status of my submission?',
      answer:
        "Yes, the portal provides real-time tracking of your protocol's review status and feedback from the review committee.",
    },
    {
      question: 'What are the benefits of using the portal?',
      answer: [
        'Centralized submission and review',
        'Faster and more transparent review process',
        'Support for clinical trials and multi-site research',
        'Secure management of research documents',
      ],
      isList: true,
    },
    {
      question: 'How does the portal support ethical compliance?',
      answer:
        'The portal ensures all submissions are reviewed by the Institutional Review Committee, following national ethical guidelines and standards.',
    },
    {
      question: 'Who reviews my research protocol?',
      answer: `Your protocol is reviewed by the ${organization}-appointed review committees, which include experts in ethics, methodology, and subject-specific areas.`,
    },
    {
      question: 'Is there any cost to use the portal?',
      answer: `Access to the portal is free, but submitting a research protocol may require a fee. For details on fees, please contact ${organization}.`,
    },
    {
      question: 'How can I get support if I face issues?',
      answer: `You can contact the ${organization} support team via the portal's helpdesk, email, or phone for any technical or procedural assistance.`,
    },
  ];

  return (
    <Paper bg="white" radius="lg" p={rem(24)}>
      <Stack gap={rem(2)}>
        <Title order={5} fw={600}>
          FAQs
        </Title>
        <Text fz="body_s" fw={400} c={'dimmed'}>
          Some frequently asked questions
        </Text>
      </Stack>
      <Accordion radius="md" transitionDuration={200}>
        {FAQ_DATA?.map((faq, i) => (
          <Accordion.Item key={i} value={faq.question}>
            <Accordion.Control>{faq.question}</Accordion.Control>
            <Accordion.Panel>
              {faq.isList ? (
                <Stack gap={8}>
                  {faq.answer.map((item, idx) => (
                    <Group key={idx} align="flex-start" gap={8}>
                      <ThemeIcon size={8} radius="xl" color="blue" />
                      <Text fz="sm" c="dimmed">
                        {item}
                      </Text>
                    </Group>
                  ))}
                </Stack>
              ) : (
                <Text fz="sm" c="dimmed">
                  {faq.answer}
                </Text>
              )}
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </Paper>
  );
}
