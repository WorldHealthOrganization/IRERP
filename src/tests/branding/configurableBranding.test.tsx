import type { IBrandingConfig } from '@/configs/branding.config';
import GuestFooter from '@/layouts/guest/Footer';
import ContactUs from '@pages/contact';
import FAQs from '@pages/faq';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

const branding = vi.hoisted((): IBrandingConfig => ({
  supportedBy: {},
  developedBy: {},
  contact: {},
}));

vi.mock('@/configs/branding.config', () => ({
  BRANDING: branding,
  RECAPTCHA_SITE_KEY: undefined,
}));

vi.mock('@hooks/useAppBrandingData', () => ({
  useAppBrandingData: () => ({
    brandingData: { portal_name: 'Example Research Portal', nhrc_name: 'ERC' },
    isLoading: false,
    error: null,
    refresh: vi.fn(),
  }),
}));

vi.mock('@pages/contact/components/contactForm', () => ({
  default: () => <div data-testid="contact-form" />,
}));

function renderWithProviders(ui: React.ReactNode) {
  return render(
    <TestProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </TestProvider>,
  );
}

describe('configurable branding', () => {
  beforeEach(() => {
    branding.aboutUrl = undefined;
    branding.supportedBy = {};
    branding.developedBy = {};
    branding.contact = {};
  });

  describe('footer', () => {
    it('hides partner logos and the About link when nothing is configured', () => {
      renderWithProviders(<GuestFooter />);

      expect(
        screen.queryByTestId('footer-supported-by'),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId('footer-developed-by'),
      ).not.toBeInTheDocument();
      expect(screen.queryByText('footer.aboutNhrc')).not.toBeInTheDocument();
    });

    it('shows the configured partner logos and About link', () => {
      branding.aboutUrl = 'https://example.org/about';
      branding.supportedBy = {
        name: 'Example Partner',
        logo: '/branding/partner.svg',
      };
      branding.developedBy = {
        name: 'Example Developer',
        logo: '/branding/developer.svg',
      };

      renderWithProviders(<GuestFooter />);

      expect(screen.getByTestId('footer-supported-by')).toBeInTheDocument();
      expect(screen.getByAltText('Example Partner')).toHaveAttribute(
        'src',
        '/branding/partner.svg',
      );
      expect(screen.getByAltText('Example Developer')).toHaveAttribute(
        'src',
        '/branding/developer.svg',
      );
      expect(screen.getByText('footer.aboutNhrc').closest('a')).toHaveAttribute(
        'href',
        'https://example.org/about',
      );
    });
  });

  describe('contact page', () => {
    it('shows no contact details or map when nothing is configured', () => {
      renderWithProviders(<ContactUs />);

      expect(screen.getByTestId('contact-details')).toBeEmptyDOMElement();
      expect(screen.queryByTestId('contact-map')).not.toBeInTheDocument();
      expect(screen.getByTestId('contact-form')).toBeInTheDocument();
    });

    it('shows the configured contact details and map', () => {
      branding.contact = {
        address: '1 Example Street',
        phone: '+1-555-0100',
        email: 'contact@example.org',
        mapEmbedUrl: 'https://maps.example.org/embed',
      };

      renderWithProviders(<ContactUs />);

      expect(screen.getByText('1 Example Street')).toBeInTheDocument();
      expect(screen.getByText('Call : +1-555-0100')).toBeInTheDocument();
      expect(
        screen.getByText('Email : contact@example.org'),
      ).toBeInTheDocument();
      expect(screen.getByTestId('contact-map')).toHaveAttribute(
        'src',
        'https://maps.example.org/embed',
      );
    });
  });

  describe('FAQ page', () => {
    it('uses the configured portal and organisation names', () => {
      renderWithProviders(<FAQs />);

      expect(
        screen.getByText('What is Example Research Portal?'),
      ).toBeInTheDocument();
      expect(screen.queryByText(/NHRC/)).not.toBeInTheDocument();
    });
  });
});
