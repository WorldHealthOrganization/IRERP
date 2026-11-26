import { MantineProvider } from '@mantine/core';
import TraniningsAndCertificatesFields from '@pages/auth/users/completeProfile/trainingsAndCertificatesFields';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// ✅ Mock Translation component
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// ✅ Mock useFetch hook
vi.mock('@hooks/useFetch', () => ({
  default: () => ({
    data: {
      data: {
        results: [
          { id: 1, label: 'Training A' },
          { id: 2, label: 'Others' },
        ],
      },
    },
  }),
}));

// ✅ Mock FormElements component
vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => (
    <div data-testid={props.id as string}>
      {typeof props.placeholder === 'string' ||
      typeof props.placeholder === 'number'
        ? props.placeholder
        : null}
      {props.rightSection as React.ReactNode}
    </div>
  ),
}));

describe('TrainingsAndCertificatesFields', () => {
  const setFieldValue = vi.fn();
  const removeTrainingFields = vi.fn();

  const baseForm = {
    getValues: vi.fn(() => ({
      trainings: [
        { training_certificate: '1', files: 'certificate.pdf' },
        { training_certificate: '2', files: null },
      ],
    })),
    getInputProps: vi.fn(() => ({})),
    values: {
      trainings: [
        { training_certificate: '1', files: 'certificate.pdf' },
        { training_certificate: '2', files: null },
      ],
    },
    setFieldValue,
    // rest of form mock methods omitted for brevity (include if used)
  };

  it('renders with training options and placeholders', () => {
    render(
      <MantineProvider>
        <TraniningsAndCertificatesFields
          // @ts-expect-error fix later
          form={baseForm}
          index={0}
          removeTrainingFields={removeTrainingFields}
        />
      </MantineProvider>,
    );

    expect(
      screen.getByText(
        'completeProfile.steps.educationAndExpertise.trainingsAndCertificates.type_of_training_certificate',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'completeProfile.steps.educationAndExpertise.trainingsAndCertificates.trainingCertificatePlaceholder',
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'completeProfile.steps.educationAndExpertise.trainingFilePlaceholder',
      ),
    ).toBeInTheDocument();
  });

  // it('removes file when close icon is clicked', () => {
  //   render(
  //     <MantineProvider>
  //       <TraniningsAndCertificatesFields
  //         form={baseForm}
  //         index={0}
  //         removeTrainingFields={removeTrainingFields}
  //       />
  //     </MantineProvider>,
  //   );

  //   const fileRemoveIcon = screen.getByTestId('remove-file-0');
  //   fireEvent.click(fileRemoveIcon);

  //   expect(setFieldValue).toHaveBeenCalledWith('trainings.0.files', null);
  // });

  // it('calls removeTrainingFields when outer remove icon is clicked', () => {
  //   render(
  //     <MantineProvider>
  //       <TraniningsAndCertificatesFields
  //         form={baseForm}
  //         index={0}
  //         removeTrainingFields={removeTrainingFields}
  //       />
  //     </MantineProvider>,
  //   );

  //   const trainingRemoveIcon = screen.getByTestId('remove-training-0');
  //   fireEvent.click(trainingRemoveIcon);

  //   expect(removeTrainingFields).toHaveBeenCalledWith(0);
  // });
});
