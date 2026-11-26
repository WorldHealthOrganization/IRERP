import cax from '@libs/cax';
import { useQuery } from '@tanstack/react-query';

type ProtocolType = 'meeting' | 'visit';

export default function useProtocols(type: ProtocolType, ircId: string) {
  const protocolQuery = useQuery({
    queryKey: ['protocols/meetings/', type],
    queryFn: async () =>
      await cax().get(`protocols/meetings/?irc=${ircId}&type=${type}`),
  });
  return protocolQuery;
}

export type TProtocolsQuery = ReturnType<typeof useProtocols>;
