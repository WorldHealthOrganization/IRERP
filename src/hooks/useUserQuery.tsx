import { IResponse } from '@/interface/api.interface';
import { setProfile } from '@/redux/slices/user.slice';
import { TUser } from '@/validations/user.validation';
import cax from '@libs/cax';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { useDispatch } from 'react-redux';

export function userProfileQueryOption(access?: string | null) {
  return queryOptions({
    queryKey: ['/profiles/info/', null],
    queryFn: () =>
      cax(access as string)
        .get('/profiles/info/')
        .then((res: AxiosResponse<IResponse<TUser>>) => res.data)
        .catch((err: AxiosError<IResponse<TUser>>) => {
          throw err.response?.data as IResponse<TUser>;
        }),
    retry: false,
    refetchOnWindowFocus: 'always',
    enabled: !!access,
    staleTime: Infinity,
  });
}

export function useUserQuery() {
  const dispatch = useDispatch();
  const access = localStorage.getItem(__APP__.tokenKey) || null;
  const query = useQuery(userProfileQueryOption(access));
  if (query.isSuccess) {
    dispatch(setProfile(query?.data?.data));
  }
  return query;
}
