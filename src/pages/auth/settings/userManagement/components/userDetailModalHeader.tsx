// import { IResponse } from '@/interface/api.interface';
// import { TUser } from '@/validations/user.validation';
// import Translation from '@components/Translation';
// import { usePlatformSettings } from '@hooks/useAppSettings';
// import useFetch from '@hooks/useFetch';
// import {
//   ActionIcon,
//   Avatar,
//   Badge,
//   Divider,
//   Flex,
//   Group,
//   rem,
//   Stack,
//   Text,
// } from '@mantine/core';
// import { modals } from '@mantine/modals';
// import {
//   IconRosetteDiscountCheck,
//   IconRosetteDiscountCheckOff,
//   IconX,
// } from '@tabler/icons-react';
// import { prettyJoin } from '@utils/stringUtils';
// import dayjs from 'dayjs';

// type UserDetailModalProps = {
//   id: ID;
// };

// const UserDetailHeader = ({ id }: UserDetailModalProps) => {
//   const userDetail = useFetch<'get', IResponse<TUser>>(
//     `/profiles/${id}`,
//     'get',
//   );
//   const user = userDetail.data?.data;

//   const first_name = user?.first_name;
//   const middle_name = user?.middle_name;
//   const last_name = user?.last_name;

//   const expertise = user?.technical_expertise;
//   const trainings = user?.training_certificates;

//   const settings = usePlatformSettings();

//   return (
//     <Stack gap={rem(24)}>
//       <Flex justify={'space-between'}>
//         <Text fz={'h6'} fw={600}>
//           User Info
//         </Text>
//         <ActionIcon
//           variant="light"
//           size={'xs'}
//           radius={'lg'}
//           top={'-8px'}
//           onClick={() => modals.close('userDetail')}
//         >
//           <IconX color="gray" />
//         </ActionIcon>
//       </Flex>
//       <Flex gap={rem(16)}>
//         <Avatar src={user?.image ? user.image : 'default'} />
//         <Stack w={'full'} gap={0}>
//           <Group gap={rem(8)}>
//             <Text fz={'body_s'} fw={500}>
//               {prettyJoin(
//                 first_name as string,
//                 middle_name as string,
//                 last_name as string,
//               )}
//             </Text>
//             <Badge
//               size="md"
//               radius="md"
//               c="dimmed"
//               bg="gray.1"
//               className="capitalize"
//             >
//               {user?.is_active ? 'Active' : 'Inactive'}
//             </Badge>
//             <Badge
//               radius="md"
//               size="md"
//               fz={'caption_m'}
//               fw={500}
//               c={'black'}
//               className="capitalize"
//               bg={user?.is_superuser ? 'red.0' : 'gray.1'}
//             >
//               {user?.is_superuser ? 'Super Admin' : user?.active_role}
//             </Badge>
//           </Group>
//           <Text fz={'caption_l'} fw={400} c={'dimmed'}>
//             {user?.email}
//           </Text>
//         </Stack>
//       </Flex>

//       <Divider />

//       <Flex justify={'space-between'}>
//         <Stack gap={0}>
//           <Text fw={500} fz={'capiton_l'}>
//             Registered on:
//           </Text>
//           <Text c={'dimmed'} fz={'body_s'} fw={400}>
//             {dayjs(user?.date_joined).format('MMM D, YYYY')}
//           </Text>
//         </Stack>
//         <Stack gap={0}>
//           <Text fw={500} fz={'capiton_l'}>
//             Last Login:
//           </Text>
//           <Text c={'dimmed'} fz={'body_s'} fw={400}>
//             {user?.last_login
//               ? dayjs(user?.last_login).format('MMM D, YYYY [at] h:mm A')
//               : ''}
//           </Text>
//         </Stack>
//         <Stack gap={0}>
//           <Text fw={500} fz={'capiton_l'}>
//             Email Status
//           </Text>
//           {user?.is_email_verified ? (
//             <>
//               <Badge
//                 leftSection={<IconRosetteDiscountCheck size={'16px'} />}
//                 radius="md"
//                 size="md"
//                 fz={'caption_m'}
//                 fw={500}
//                 px={rem(8)}
//                 className="capitalize"
//                 bg={'green.2'}
//                 c={'green.10'}
//               >
//                 Verified
//               </Badge>
//             </>
//           ) : (
//             <>
//               <Badge
//                 leftSection={<IconRosetteDiscountCheckOff size={'16px'} />}
//                 radius="md"
//                 size="md"
//                 fz={'caption_m'}
//                 fw={500}
//                 px={rem(8)}
//                 bg={'red.2'}
//                 c={'red.10'}
//                 className="capitalize"
//               >
//                 Unverified
//               </Badge>
//             </>
//           )}
//         </Stack>
//       </Flex>

//       {(expertise ?? []).length > 0 && (
//         <Stack gap={rem(4)}>
//           <Text fz={'caption_l'} fw={500}>
//             Technical Expertise
//           </Text>
//           <Group gap={rem(8)}>
//             {expertise?.map((item) => (
//               <Badge key={item.id} size="sm" radius="sm" c="dimmed" bg="gray.1">
//                 {item.name}
//               </Badge>
//             ))}
//           </Group>
//         </Stack>
//       )}

//       {(trainings ?? []).length > 0 && (
//         <Stack gap={rem(4)}>
//           <Text fz={'caption_l'} fw={500}>
//             Trainings
//           </Text>
//           <Group gap={rem(8)}>
//             {trainings?.map((item) => (
//               <Badge key={item.id} size="sm" radius="sm" c="dimmed" bg="gray.1">
//                 {item.label}
//               </Badge>
//             ))}
//           </Group>
//         </Stack>
//       )}
//       <Text fz={'caption_l'} fw={500}>
//         <Translation
//           tkey="userDetailModalHeader.header"
//           options={{
//             IRC: settings.settings?.erc_name
//               ? settings.settings?.erc_name
//               : 'IRC',
//           }}
//         />
//       </Text>
//     </Stack>
//   );
// };

// export default UserDetailHeader;
