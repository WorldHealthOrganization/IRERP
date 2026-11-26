import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';

export interface IIrcDetailProfile {
  image: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  fullname: string;
  phone_number: string;
  gender: string;
  date_of_birth: string;
}

export interface IIrcDetailMember {
  id: ID;
  duration_remaining: string | null;
  appointment_duration: string | null;
  profile: IIrcDetailProfile;
  role: string;
  status: string;
}

export interface IIrcDetailData {
  id: ID;
  committee_name: string;
  name: string;
  district?: string | null;
  irc_number: string;
  irc_status: string;
  submission_date: string;
  registration_date: string;
  created_by_fullname: string;
  address: {
    id: number;
    country: string;
    state: string;
    city: string;
    housenumber: string;
    street_address: string;
    irc: number;
  } | null;
  irc_member: IIrcDetailMember[];
}

export type IrcDetailOptions = Partial<
  UseQueryOptions<IResponse<IIrcDetailData>, IResponse<IIrcDetailData>>
> & { id: ID };

export const ircDetailOptions = (options?: IrcDetailOptions) =>
  queryOptions({
    ...options,
    queryKey: ['ircDetail', options?.id],
    queryFn: async () => {
      const response = await cax().get<IResponse<IIrcDetailData>>(
        `/reports/irc-detail/?irc=${options?.id}`,
      );
      return response.data;
    },
  });

export function useIrcDetailReport(options?: IrcDetailOptions) {
  return useQuery(ircDetailOptions(options));
}
