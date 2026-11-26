import Translation from '@components/Translation';
import { Button, Text } from '@mantine/core';
import useConflictOfInterest from '@pages/auth/protocolReview/hooks/useConflictOfInterest';
import { formatDate } from '@utils/date.utils';
import COINoticeCard from './COINoticeCard';
import { handleOpenDeclareCOIModal } from './DeclareCOIModal';
import TakeOverButton from './TakeOverButton';

const TKEY = 'protocolReview.tabs.summary.conflictOfInterest';

function DeclareButton() {
  return (
    <Button
      data-testid="coi-declare"
      variant="filled"
      bg="orange.2"
      size="xs"
      c="orange.9"
      tt="none"
      onClick={handleOpenDeclareCOIModal}
    >
      <Translation tkey={`${TKEY}.declareLabel`} />
    </Button>
  );
}

function NoticeText({ children }: { children: React.ReactNode }) {
  return (
    <Text fz="caption_m" fs="italic" fw={400} c="dimmed">
      {children}
    </Text>
  );
}

export default function ConflictOfInterestNotices() {
  const {
    canDeclareAsConflicted,
    canDeclareAsLead,
    noEligibleMember,
    chairmanHasCOI,
    declaration,
    actingSecretaryLeft,
    canTakeOver,
  } = useConflictOfInterest();

  return (
    <>
      {canDeclareAsConflicted && (
        <COINoticeCard
          color="orange"
          testId="coi-conflicted"
          title={<Translation tkey={`${TKEY}.conflictedTitle`} />}
          action={<DeclareButton />}
        >
          <NoticeText>
            <Translation tkey={`${TKEY}.conflictedDesc`} />
          </NoticeText>
        </COINoticeCard>
      )}
      {canDeclareAsLead && (
        <COINoticeCard
          color="gray"
          testId="coi-lead"
          title={<Translation tkey={`${TKEY}.leadTitle`} />}
          action={<DeclareButton />}
        >
          <NoticeText>
            <Translation tkey={`${TKEY}.leadDesc`} />
          </NoticeText>
        </COINoticeCard>
      )}
      {noEligibleMember && (
        <COINoticeCard
          color="gray"
          testId="coi-no-eligible"
          title={<Translation tkey={`${TKEY}.noEligibleTitle`} />}
        >
          <NoticeText>
            <Translation tkey={`${TKEY}.noEligibleDesc`} />
          </NoticeText>
        </COINoticeCard>
      )}
      {declaration && (
        <COINoticeCard
          color="blue"
          testId="coi-acting"
          title={<Translation tkey={`${TKEY}.actingTitle`} />}
        >
          <NoticeText>
            <Translation
              tkey={`${TKEY}.actingDesc`}
              options={{
                declaredBy: declaration.declared_by,
                date: formatDate(declaration.declared_at),
                acting: declaration.acting_secretary,
              }}
            />
          </NoticeText>
          <NoticeText>
            <Translation tkey={`${TKEY}.reasonLabel`} />: {declaration.reason}
          </NoticeText>
        </COINoticeCard>
      )}
      {actingSecretaryLeft && (
        <COINoticeCard
          color="orange"
          testId="coi-acting-left"
          title={<Translation tkey={`${TKEY}.actingLeftTitle`} />}
          action={canTakeOver ? <TakeOverButton /> : undefined}
        >
          <NoticeText>
            <Translation tkey={`${TKEY}.actingLeftDesc`} />
          </NoticeText>
        </COINoticeCard>
      )}
      {chairmanHasCOI && (
        <COINoticeCard
          color="orange"
          testId="coi-chairman"
          title={<Translation tkey={`${TKEY}.chairmanTitle`} />}
        >
          <NoticeText>
            <Translation tkey={`${TKEY}.chairmanDesc`} />
          </NoticeText>
        </COINoticeCard>
      )}
    </>
  );
}
