import { Stack, Text } from '@mantine/core';
import NodataImage from '../assets/image.png';

interface NoPostApprovalDataProps {
  title: string;
  subtitle?: string;
}

export default function NoPostApprovalData(props: NoPostApprovalDataProps) {
  return (
    <Stack justify="center" align="center" h="60dvh" gap={4}>
      <img src={NodataImage} alt="No Data" className="mb-4" />
      <Text fz="body_l">{props.title}</Text>
      <Text fz="body_s" c="dimmed">
        {props.subtitle}
      </Text>
    </Stack>
  );
}
