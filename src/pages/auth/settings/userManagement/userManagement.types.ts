export interface FilterType {
  role?: string;
  member?: string;
  platform_role: string;
  status: string;
  institutions: string[];
  irc_role: string[] | string;
  technical_expertise: string[];
  training: string[];
}

export interface DrawerFiltersType {
  platform_role: string;
  status: string;
  institutions: string[];
  irc_role: (typeof __IRC_ROLES__)[number]['value'][] | string;
  technical_expertise: string[];
  training: string[];
}
