import { TUser } from '@/validations/user.validation';
import ProfileAvatar from '@components/profile/viewProfile';
import useFetch from '@hooks/useFetch';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Badge,
  Button,
  Card,
  CardProps,
  Flex,
  Stack,
  Text,
} from '@mantine/core';
import { DiffArrayUser } from '@pages/auth/protocolReview/reviewPages/researchTeamAndContactInfo/components/DiffArray';
import { prettyJoin } from '@utils/stringUtils';

export default function UserProfile<T extends boolean = false>({
  user,
  isNonProfile,
  containerProps,
}: {
  isNonProfile?: T;
  user?: T extends false ? ID | null : DiffArrayUser;
  containerProps?: CardProps;
}) {
  const userData = useFetch<'get', TUser>(`/profiles/${user}/card/`, 'get', {
    enabled: !!user && !isNonProfile,
  });
  // @ts-expect-error fix later
  const u = isNonProfile ? user : userData?.data?.data;

  const name = u?.fullname
    ? u?.fullname
    : prettyJoin(u?.first_name, u?.middle_name as string, u?.last_name);

  return (
    <Card {...containerProps}>
      <Stack>
        <ProfileAvatar
          radius="full"
          userId={user as ID}
          name={name}
          detailsSlot={
            <>
              <Text fz="xs" c="dimmed">
                {u?.email}
              </Text>
              <Text flex={0.5} fz="xs">
                Phone: {u?.phone || u?.phone_number}
              </Text>
            </>
          }
          additionalNameElement={
            <Badge
              variant="outline"
              color={u?.nationality ? 'blue.7' : 'red.6'}
            >
              {u?.nationality || 'Nationality not available'}
            </Badge>
          }
          src={u?.image || ''}
          disabled
        />
        <Flex gap="sm">
          {/* Saved profiles: the CV is shown with the protocol's team details instead. */}
          {isNonProfile && u?.cv?.length > 0 && (
            <Button onClick={() => downloadAuthFile(u?.cv?.[0]?.file)}>
              Download CV
            </Button>
          )}
          {isNonProfile
            ? u?.ethics_training?.length > 0 && (
                <Button
                  size="xs"
                  onClick={() => {
                    downloadAuthFile(u?.ethics_training?.[0]?.file);
                  }}
                >
                  Download Ethics Training Certificate
                </Button>
              )
            : u?.training_certificates?.find(
                (cert: TUser['training_certificates'][number]) =>
                  String(cert.training_certificate) === String(1),
              )?.files?.[0]?.file && (
                <Button
                  size="xs"
                  onClick={() => {
                    downloadAuthFile(
                      u?.training_certificates?.find(
                        (cert: TUser['training_certificates'][number]) =>
                          String(cert.training_certificate) === String(1),
                      )?.files?.[0]?.file,
                    );
                  }}
                >
                  Download Ethics Training Certificate
                </Button>
              )}
        </Flex>
      </Stack>
    </Card>
  );
}
