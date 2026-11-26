import { TestProvider } from '@/tests/component/TestProvider';
import IrcMembershipValidation from '@pages/auth/ircReview/ircMembership/ircMembershipValidation';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('IrcMembershipValidation', () => {
  it('renders all validation buttons with appropriate labels', () => {
    render(
      <TestProvider>
        <IrcMembershipValidation />
      </TestProvider>,
    );

    const expectedLabels = [
      'Gender Representation',
      'Maximum Roles',
      'At least 7 members',
      'Non-Affiliated Members',
      'Odd Numbers of Members',
      'Required Roles',
    ];

    expectedLabels.forEach((label) => {
      const button = screen.getByRole('button', { name: label });
      expect(button).toBeInTheDocument();
    });

    expect(screen.getAllByRole('button')).toHaveLength(expectedLabels.length);
  });

  // it('contains dropdown error texts in the DOM if hovercards are rendered without portals', () => {
  //   render(
  //     <TestProvider>
  //       <IrcMembershipValidation />
  //     </TestProvider>,
  //   );

  //   // Use flexible text matching
  //   expect(
  //     screen.getByText((text) =>
  //       text.includes('At least 1 female representative'),
  //     ),
  //   ).toBeInTheDocument();

  //   expect(
  //     screen.getByText((text) =>
  //       text.includes('There must be exactly 1 chairman'),
  //     ),
  //   ).toBeInTheDocument();
  // });
});
