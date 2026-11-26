import { IResponse } from '@/interface/api.interface';
import { setActiveIrc } from '@/redux/slices/irc.slice';
import { RootState } from '@/redux/store';
import { AUTH_IRC_REGISTER_REVIEW_ROUTE } from '@/route-names';
import useFetch from '@hooks/useFetch';
import { ircQueryOption } from '@hooks/useIrc';
import queryClient from '@libs/queryClient';
import { Button } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { MutateFunction } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export function handleSubmitRenewal(
  ircId: ID,
  startRenewal: MutateFunction<unknown, unknown, { irc: ID }>,
) {
  if (!ircId) return;
  startRenewal({
    irc: ircId,
  });
}

export default function StartRenewalButton({
  title,
  isOutsideOfIrcSummary = false,
}: {
  title?: string;
  isOutsideOfIrcSummary?: boolean;
}) {
  const navigate = useNavigate();
  const myActiveIrc = useSelector((state: RootState) => state.irc.myActiveIrc);
  const dispatch = useDispatch();
  const startRenewal = useFetch<'post', IResponse<unknown>>(
    '/irc/renewals/start/',
    'post',
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          queryKey: ircQueryOption(myActiveIrc?.id as ID).queryKey,
        });
        dispatch(setActiveIrc({ ...myActiveIrc, under_renewal: true }));
        if (isOutsideOfIrcSummary && myActiveIrc?.id) {
          navigate(
            AUTH_IRC_REGISTER_REVIEW_ROUTE.replace(
              ':id',
              myActiveIrc?.id as unknown as string,
            ),
          );
        }
      },
    },
  );

  return (
    <Button
      variant="default"
      fz="caption_l"
      size="compact-md"
      data-testid="start-renewal-btn"
      leftSection={<IconRefresh color="gray" size={20} />}
      style={(theme) => ({
        border: '1px solid transparent',
        borderColor: theme.colors.gray[2],
      })}
      onClick={() =>
        handleSubmitRenewal(
          myActiveIrc?.id as ID,
          startRenewal.mutate as MutateFunction<unknown, unknown, { irc: ID }>,
        )
      }
    >
      {title || 'Start Renewal'}
    </Button>
  );
}
