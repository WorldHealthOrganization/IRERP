// CoInvestigatorsSelector.test.tsx
import CoInvestigatorsSelector from '@pages/auth/protocols/forms/components/researchTeamsComponents/coInvestigatorsSelector';
import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

describe('CoInvestigatorsSelector', () => {
  test('renders an empty div', () => {
    const { container } = render(<CoInvestigatorsSelector />);

    // The component should render a div element
    const divElement = container.firstChild;
    expect(divElement).toBeInTheDocument();
    expect(divElement?.nodeName).toBe('DIV');
  });

  test('renders without any children', () => {
    const { container } = render(<CoInvestigatorsSelector />);

    // The div should be empty (no children)
    const divElement = container.firstChild as HTMLElement;
    expect(divElement.children.length).toBe(0);
  });

  test('has no text content', () => {
    render(<CoInvestigatorsSelector />);

    // There should be no visible text content
    expect(screen.queryByText(/.+/)).not.toBeInTheDocument();
  });

  test('matches snapshot', () => {
    const { container } = render(<CoInvestigatorsSelector />);
    expect(container).toMatchSnapshot();
  });

  test('has no specific classes or attributes', () => {
    const { container } = render(<CoInvestigatorsSelector />);

    const divElement = container.firstChild as HTMLElement;
    // Should not have any classes
    expect(divElement.className).toBe('');
    // Should not have any specific attributes
    expect(divElement.attributes.length).toBe(0);
  });

  test('is a simple functional component', () => {
    // This test verifies the component doesn't throw any errors during render
    expect(() => render(<CoInvestigatorsSelector />)).not.toThrow();
  });

  test('returns exactly one div element', () => {
    const { container } = render(<CoInvestigatorsSelector />);

    // Should only have one direct child (the div)
    expect(container.children.length).toBe(1);
    expect(container.firstChild?.nodeName).toBe('DIV');
  });
});
