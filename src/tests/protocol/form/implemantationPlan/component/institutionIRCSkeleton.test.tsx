// InstitutionIRCsSkeleton.test.tsx
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Provide lightweight, predictable replacements for Mantine components
vi.mock('@mantine/core', () => {
  return {
    __esModule: true,
    Card: (props: any) => (
      <div data-testid="mantine-card">{props.children}</div>
    ),
    Group: (props: any) => (
      <div data-testid="mantine-group">{props.children}</div>
    ),
    Stack: (props: any) => (
      <div data-testid="mantine-stack">{props.children}</div>
    ),
    Skeleton: (props: any) => (
      <div
        data-testid="mantine-skeleton"
        data-circle={props.circle ? 'true' : 'false'}
        data-width={String(props.width ?? '')}
        data-height={String(props.height ?? '')}
      />
    ),
    rem: (v: any) => v,
  };
});

// import { InstitutionIRCsSkeleton } from './InstitutionIRCsSkeleton';
import { InstitutionIRCsSkeleton } from '@pages/auth/protocols/forms/components/implementationPlanComponents/components/InstitutionIRCsSkeleton';

describe('InstitutionIRCsSkeleton', () => {
  it('renders header skeletons and list skeletons with correct counts', () => {
    render(<InstitutionIRCsSkeleton />);

    const skeletons = screen.getAllByTestId('mantine-skeleton');
    expect(skeletons).toHaveLength(12);

    expect(screen.getByTestId('mantine-card')).toBeInTheDocument();
    expect(screen.getByTestId('mantine-stack')).toBeInTheDocument();

    expect(
      screen.getAllByTestId('mantine-group').length,
    ).toBeGreaterThanOrEqual(1);

    const circleSkeleton = skeletons.find(
      (el) => el.getAttribute('data-circle') === 'true',
    );
    expect(circleSkeleton).toBeDefined();
  });

  it('renders three list rows inside the Card', () => {
    render(<InstitutionIRCsSkeleton />);

    const groups = screen.getAllByTestId('mantine-group');
    expect(groups.length).toBeGreaterThanOrEqual(4);
  });
});
