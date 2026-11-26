import { ResearchTeamMember } from '@/interface/protocol.interface';
import { TUser } from '@/validations/user.validation';
import UserProfile from '@components/UserProfile';
import { Avatar, Card, Flex, Group, Text } from '@mantine/core';
import { prettyJoin } from '@utils/stringUtils';
import { diffWords } from 'diff';

export type DiffArrayUser<T extends 'user' | 'member' = 'member'> =
  T extends 'member'
    ? Prettify<Partial<ResearchTeamMember> & { fullname?: string }>
    : TUser;

type DiffArrayProps = {
  oldArray: DiffArrayUser[];
  newArray: DiffArrayUser[];
};

export default function DiffArray({ oldArray, newArray }: DiffArrayProps) {
  const byId = (arr: DiffArrayUser[]) =>
    Object.fromEntries(
      arr.map((s: DiffArrayUser) => {
        if ('profile' in s) {
          return [s?.profile, s];
        } else {
          return [s.id, s];
        }
      }),
    );

  const oldMap = byId(oldArray);
  const newMap = byId(newArray);

  const allIds = Array.from(
    new Set([...Object.keys(oldMap), ...Object.keys(newMap)]),
  );

  return (
    <div>
      {allIds.map((id) => {
        const oldItem = oldMap[id];
        const newItem = newMap[id];

        // Completely new
        if (!oldItem) {
          return (
            <Flex key={id} bg="#d4f8d4" align="center" gap="xs" ps="sm">
              <UserProfile
                user={newItem?.profile || newItem}
                isNonProfile={!newItem?.profile}
                containerProps={{
                  bg: 'transparent',
                  flex: 1,
                }}
              />
            </Flex>
          );
        }

        // Completely removed
        if (!newItem) {
          const name =
            oldItem?.fullname ||
            prettyJoin(
              oldItem?.first_name,
              oldItem?.middle_name as string,
              oldItem?.last_name,
            );
          return (
            <Flex key={id} bg="#f8d4d4" align="center" gap="xs" ps="sm">
              <Card bg="transparent">
                <Group py="xs" gap="xs">
                  <Avatar name={name} />
                  <Text fz="caption_l" fw={500}>
                    {name}
                  </Text>
                  <Text fz="caption_l" c="dimmed">
                    has been removed
                  </Text>
                </Group>
              </Card>

              {/* <UserProfile
                user={oldItem?.profile || oldItem}
                isNonProfile={!oldItem?.profile}
                containerProps={{
                  bg: 'transparent',
                  flex: 1,
                }}
              /> */}
            </Flex>
          );
        }

        // Modified
        const modifiedUser = { ...newItem };

        for (const key of Object.keys({ ...oldItem, ...newItem })) {
          if (oldItem[key] !== newItem[key]) {
            if (
              typeof newItem[key] === 'string' &&
              typeof oldItem[key] === 'string'
            ) {
              // Highlight changes in strings
              const parts = diffWords(
                String(oldItem[key] ?? ''),
                String(newItem[key] ?? ''),
              );
              modifiedUser[key] = (
                <>
                  {parts.map((part, i) => {
                    let style: React.CSSProperties = {};
                    if (part.added) style = { backgroundColor: '#d4f8d4' };
                    if (part.removed)
                      style = {
                        backgroundColor: '#f8d4d4',
                        textDecoration: 'line-through',
                      };
                    return (
                      <span key={i} style={style}>
                        {part.value}
                      </span>
                    );
                  })}
                </>
              );
            }
          }
        }

        return (
          <Flex key={id} align="center" gap="xs" ps="sm">
            <UserProfile
              user={modifiedUser?.profile || modifiedUser}
              isNonProfile={!modifiedUser?.profile}
              containerProps={{
                bg: 'transparent',
                flex: 1,
              }}
            />
          </Flex>
        );
      })}
    </div>
  );
}
