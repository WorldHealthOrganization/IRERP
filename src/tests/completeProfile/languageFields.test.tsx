import { MantineProvider } from '@mantine/core';
import LanguageFields from '@pages/auth/users/completeProfile/languageFields';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// Mock Translation component
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock FormElements component
vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: (
    props: React.ComponentPropsWithoutRef<'div'> & {
      id: string;
      label?: React.ReactNode;
      placeholder?: React.ReactNode;
    },
  ) => (
    <div data-testid={props.id}>
      {props.label}
      {props.placeholder}
    </div>
  ),
}));

describe('LanguageFields', () => {
  const removeLanguageFields = vi.fn();

  const baseForm = {
    getInputProps: vi.fn(() => ({})),
    getValues: vi.fn(() => ({
      languages: [{ language: 'English', proficiency: 'fluent' }],
    })),
    values: {
      languages: [{ language: 'English', proficiency: 'fluent' }],
    },
  };

  it('renders language and proficiency fields', () => {
    render(
      <MantineProvider>
        <LanguageFields
          // @ts-expect-error fix later
          form={baseForm}
          index={0}
          removeLanguageFields={removeLanguageFields}
        />
      </MantineProvider>,
    );

    expect(screen.getByTestId('language')).toBeInTheDocument();
    expect(screen.getByTestId('proficiency')).toBeInTheDocument();

    // Check translated labels (since mocked, it renders keys)
    expect(screen.getByText('Language')).toBeInTheDocument();
    expect(screen.getByText('Proficiency')).toBeInTheDocument();
  });
});
