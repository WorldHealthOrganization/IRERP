/// <reference types="vite/client" />

declare interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_LOCALE: string;
  readonly VITE_DATE_FORMAT: string;
  readonly VITE_RECAPTCHA_SITE_KEY: string;
  readonly VITE_LANGUAGE_SELECT_FEATURE: number;
  readonly VITE_PI_ID: string;
  readonly VITE_STUDENT_RESEARCHER_ID: string;
  readonly VITE_BRAND_ABOUT_URL?: string;
  readonly VITE_BRAND_SUPPORTED_BY_NAME?: string;
  readonly VITE_BRAND_SUPPORTED_BY_LOGO?: string;
  readonly VITE_BRAND_DEVELOPED_BY_NAME?: string;
  readonly VITE_BRAND_DEVELOPED_BY_LOGO?: string;
  readonly VITE_CONTACT_ADDRESS?: string;
  readonly VITE_CONTACT_PHONE?: string;
  readonly VITE_CONTACT_EMAIL?: string;
  readonly VITE_CONTACT_MAP_EMBED_URL?: string;
}

declare type ID = number | string;

declare const __ENV__: ImportMetaEnv;

declare const __OTP_COOLDOWN_TIME__: number;

declare const __EMAIL_COOLDOWN_TIME__: number;

declare const __EMAIL_TOKEN_EXPIRY__: number;

declare const __LOGIN_ATTEMPTS_TIMEOUT__: number;

declare const __EMAIL_RESET_TOKEN_EXPIRY__: number;

declare const __IRC_ROLES__: { value: string; label: string; order: number }[];
declare const __ADDITIONAL_IRC_ROLES__: {
  value: string;
  label: string;
  order: number;
}[];
declare const __ROLES__: { value: string; label: string }[];
declare const __INSTITUTE_NATURE__: { value: string; label: string }[];
declare const __IRC_STATUS__: { path: string; label: string }[];

declare const __DEFAULT_PAGE_INDEX__: number;
declare const __DEFAULT_PAGE_SIZE__: number;

declare const __MAX_ACCEPTED_FILES__: number;
declare const __MAX_ACCEPTED_FILE_SIZE__: number;

declare const ___ACCEPTED_IMAGE_EXTENSIONS__: string[];
declare const ___ACCEPTED_FILE_EXTENSIONS__: string[];
declare const ___ACCEPTED_WORD_FILE_EXTENSIONS__: string[];
declare const ___ACCEPTED_PDF_FILE_EXTENSIONS__: string[];
declare const ___ACCEPTED_VIDEO_EXTENSIONS__: string[];

declare const __APP__: {
  tokenKey: string;
  refreshTokenKey: string;
};

declare type Prettify<T> = {
  [K in keyof T]: T[K];
};

declare module '*.yaml' {
  const content: unknown;
  export default content;
}

declare module '*.docx' {
  const src: string;
  export default src;
}

declare const __PAYMENT_METHODS__: string[];
declare const __CURRENCIES__: string[];
declare const __EMAIL_REGEX__: RegExp;
declare const __COMMENT_NESTING__: number;
