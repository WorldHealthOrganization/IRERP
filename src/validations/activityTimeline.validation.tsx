import { TFile } from './misc.validation';

export type TActivityAction<T> = {
  label: string;
  type: string;
  data: T[] | string;
  files: TFile[];
};

export type TActivityTimeline<T> = {
  id: number;
  first_name: string;
  last_name: string;
  profile_id: ID;
  profile_image: string;
  created_at: string;
  summary: string;
  additional_info: string;
  action: TActivityAction<T>;
  image_url: { file: string }[];
};
