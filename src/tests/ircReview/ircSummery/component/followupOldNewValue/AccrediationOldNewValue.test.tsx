import { TestProvider } from '@/tests/component/TestProvider';
import AccrediationOldNewValue from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/AccrediationOldNewValue';
import { render, screen } from '@testing-library/react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

const oldValueMock = [
  {
    id: 1,
    accrediting_agency_name: 'Agency One',
    year: '2020',
    irc_name: 'IRC A',
  },
  {
    id: 2,
    accrediting_agency_name: 'Agency Two',
    year: '2021',
    irc_name: 'IRC B',
  },
];

const newValueMock = [
  {
    id: 3,
    accrediting_agency_name: 'Agency Three',
    year: '2023',
    irc_name: 'IRC C',
  },
];

describe('AccrediationOldNewValue', () => {
  const renderComponent = () => {
    render(
      <TestProvider>
        <AccrediationOldNewValue
          oldValue={oldValueMock}
          newValue={newValueMock}
        />
      </TestProvider>,
    );
  };
  it('renders new accreditation badges when newValue is provided', () => {
    renderComponent();
    expect(screen.getByText(/Accreditation Agency/i)).toBeInTheDocument();

    expect(screen.getByText(/Agency Three/)).toBeInTheDocument();
    // expect(screen.getByText('(2023)')).toBeInTheDocument();

    expect(screen.queryByText(/removed/i)).not.toBeInTheDocument();
  });

  it('does not render new badges when newValue is empty', () => {
    render(
      <TestProvider>
        <AccrediationOldNewValue oldValue={oldValueMock} newValue={[]} />
      </TestProvider>,
    );

    // Verify the label is still shown
    expect(screen.getByText('Accreditation Agency')).toBeInTheDocument();

    // Verify none of the new badges are rendered
    newValueMock.forEach((item) => {
      const expectedText = `${normalizeSnakeCase(item.accrediting_agency_name)}(${item.year})`;
      expect(screen.queryByText(expectedText)).not.toBeInTheDocument();
    });

    // Verify old badges are still rendered with line-through using test IDs
    oldValueMock.forEach((item) => {
      const badge = screen.getByTestId(`old-badge-${item.id}`);
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveStyle('text-decoration: line-through');

      // Verify the content is correct
      const expectedText = `${normalizeSnakeCase(item.accrediting_agency_name)}(${item.year})`;
      expect(badge).toHaveTextContent(expectedText);
    });
  });

  it('renders old accreditation badges with line-through when oldValue is provided', () => {
    renderComponent();
    expect(screen.getByText(/Accreditation Agency/i)).toBeInTheDocument();

    // Check old badges text-decoration style
    oldValueMock.forEach((item) => {
      const badge = screen.getByTestId(`old-badge-${item.id}`);
      expect(badge).toHaveStyle('text-decoration: line-through');
      expect(badge).toHaveTextContent(item.accrediting_agency_name);
      expect(badge).toHaveTextContent(`(${item.year})`);
    });

    // Should NOT render "was not added" message
    expect(screen.queryByText(/was not added/i)).not.toBeInTheDocument();
  });

  it('renders only the label when both oldValue and newValue are empty', () => {
    render(
      <TestProvider>
        <AccrediationOldNewValue oldValue={[]} newValue={[]} />
      </TestProvider>,
    );

    // Verify the label is still shown
    expect(screen.getByText('Accreditation Agency')).toBeInTheDocument();

    // Verify no badges are rendered
    const allBadges = screen.queryAllByRole('generic', { name: /Agency/ });
    expect(allBadges.length).toBe(0);

    // Verify no messages about removal or addition are shown
    expect(
      screen.queryByText(/Accrediation Details have been removed/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Accrediation Details was not added/i),
    ).not.toBeInTheDocument();
  });

  it('renders both old and new badges when both values are provided', () => {
    renderComponent();

    // Check new badges
    expect(screen.getByText(/Agency Three/)).toBeInTheDocument();
    // expect(screen.getByText('(2023)')).toBeInTheDocument();

    // Check old badges with line-through
    oldValueMock.forEach((item) => {
      const badgeText = screen.getByText(
        new RegExp(item.accrediting_agency_name, 'i'),
      );
      const badgeElement = badgeText.closest('.mantine-Badge-root'); // change selector as needed

      expect(badgeElement).toBeInTheDocument();
      expect(badgeElement).toHaveStyle('text-decoration: line-through');
    });

    // Should NOT render removal or addition messages
    expect(screen.queryByText(/removed/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/was not added/i)).not.toBeInTheDocument();
  });
});
