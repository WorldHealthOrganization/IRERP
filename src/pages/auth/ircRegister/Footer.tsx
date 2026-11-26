import { AppShell, Button, Flex, Progress } from '@mantine/core';
import { IconArrowNarrowRight } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
interface TIrcRegisterType {
  ircRegisterType?: string;
  isIrcTypeSelectionPage?: boolean;
}
export default function AuthFooter({
  ircRegisterType,
  isIrcTypeSelectionPage,
}: TIrcRegisterType) {
  const navigate = useNavigate();
  const { step, type } = useParams();
  const ircProgress = {
    'institutional-profile': 17,
    'irc-details': 34,
    'research-profile': 51,
    'irc-membership': 68,
    'supporting-documents': 85,
  };
  if (['edit', 'system-flag'].includes(type as string)) {
    return;
  }
  return (
    <AppShell.Footer data-testid="footer-component">
      {!isIrcTypeSelectionPage && (
        <Progress
          value={ircProgress[step as keyof typeof ircProgress] || 0}
          radius={0}
          size={'sm'}
        />
      )}
      <Flex
        h="100%"
        w="100%"
        align="center"
        justify={
          isIrcTypeSelectionPage || step === 'institutional-profile'
            ? 'flex-end'
            : 'space-between'
        }
        px="md"
      >
        {!isIrcTypeSelectionPage && step !== 'institutional-profile' && (
          <Button
            variant="default"
            size="sm"
            fw={500}
            onClick={() => navigate(-1)}
          >
            Back
          </Button>
        )}
        <Button
          fw={500}
          rightSection={<IconArrowNarrowRight size={24} />}
          type="submit"
          disabled={!ircRegisterType && isIrcTypeSelectionPage}
        >
          Continue
        </Button>
      </Flex>
    </AppShell.Footer>
  );
}
