import { Stack, Textarea } from '@mantine/core';

export function ProtocolResubmissionContent({
  setComment,
  error,
}: {
  setComment: (value: string) => void;
  error?: string | null;
}) {
  return (
    <Stack my="md">
      <Textarea
        rows={4}
        label="Overall Comments"
        placeholder="Describe the overall changes made to address reviewer comments..."
        onChange={(e) => setComment(e.target.value)}
        error={error}
      />
    </Stack>
  );
}
