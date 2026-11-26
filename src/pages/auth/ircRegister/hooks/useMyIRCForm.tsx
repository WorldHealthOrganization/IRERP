import { IRC } from '@/interface/irc.interface';
import { setIrcLoading } from '@/redux/slices/irc.slice';
import { RootState } from '@/redux/store';
import useIrc from '@hooks/useIrc';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';

export default function useMyIrcForm(): IRC {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const ircId = searchParams.get('id');
  const IRCQuery = useIrc({
    ircId: ircId as ID,
    options: {
      enabled: !!ircId,
      refetchOnWindowFocus: false,
    },
  });
  dispatch(setIrcLoading(IRCQuery.isLoading));

  const { myIrc } = useSelector((state: RootState) => state.irc);

  return ircId ? (IRCQuery.data?.data as IRC) : (myIrc as IRC);
}
