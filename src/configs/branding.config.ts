/**
 * Deployment-specific branding that is not managed in Platform Settings.
 *
 * Every value comes from a `VITE_*` environment variable (see `.env.example`).
 * Anything left empty is hidden, so a fresh deployment shows no third-party
 * names or logos until the deployer configures their own.
 */

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export interface IBrandingPartner {
  name?: string;
  logo?: string;
}

export interface IBrandingConfig {
  /** "About <organisation>" link in the footer. */
  aboutUrl?: string;
  /** Footer "Supported by" partner. */
  supportedBy: IBrandingPartner;
  /** Footer "Developed by" credit. */
  developedBy: IBrandingPartner;
  /** Details shown on the Contact Us page. */
  contact: {
    address?: string;
    phone?: string;
    email?: string;
    /** Embeddable map URL (e.g. a Google Maps or OpenStreetMap embed link). */
    mapEmbedUrl?: string;
  };
}

const env = import.meta.env;

export const BRANDING: IBrandingConfig = {
  aboutUrl: optional(env.VITE_BRAND_ABOUT_URL),
  supportedBy: {
    name: optional(env.VITE_BRAND_SUPPORTED_BY_NAME),
    logo: optional(env.VITE_BRAND_SUPPORTED_BY_LOGO),
  },
  developedBy: {
    name: optional(env.VITE_BRAND_DEVELOPED_BY_NAME),
    logo: optional(env.VITE_BRAND_DEVELOPED_BY_LOGO),
  },
  contact: {
    address: optional(env.VITE_CONTACT_ADDRESS),
    phone: optional(env.VITE_CONTACT_PHONE),
    email: optional(env.VITE_CONTACT_EMAIL),
    mapEmbedUrl: optional(env.VITE_CONTACT_MAP_EMBED_URL),
  },
};

/** reCAPTCHA is used only when a site key is configured. */
export const RECAPTCHA_SITE_KEY = optional(env.VITE_RECAPTCHA_SITE_KEY);
