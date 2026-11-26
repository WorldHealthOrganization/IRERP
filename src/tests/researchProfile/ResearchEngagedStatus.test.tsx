import ResearchEngagedStatus from '@pages/auth/ircReview/researchProfile/ResearchEngagedStatus';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TestProvider } from '../component/TestProvider';

describe('ResearchEngagedStatus', () => {
  it('renders image and both texts', () => {
    render(
      <TestProvider>
        <ResearchEngagedStatus />
      </TestProvider>,
    );

    // Check texts
    expect(
      screen.getByText(
        'No research profile has been added for this institution',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /To ensure complete research-related information, please update the IRC section/i,
      ),
    ).toBeInTheDocument();

    // Check Mantine Image (with empty alt)
    const image = screen.getByAltText('');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src');
  });
});
