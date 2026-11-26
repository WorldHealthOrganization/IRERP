// __tests__/EducationAndExpertiseFields.test.tsx

import * as useFetchHook from '@hooks/useFetch';
import { useForm } from '@mantine/form';
import EducationAndExpertiseForm from '@pages/auth/users/completeProfile/educationAndExpertise';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
// Removed: import configureStore from 'redux-mock-store';
import { Grid } from '@mantine/core';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider'; // Mantine + Router + Redux wrapper

// Mock ResizeObserver for Mantine components
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserver;

// Mock useFetch
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

const mockDegrees = {
  data: {
    data: {
      results: [
        { id: 1, name: 'Bachelor' },
        { id: 2, name: 'Master' },
      ],
    },
  },
  isLoading: false,
  isError: false,
};

const mockTechExpertise = {
  data: {
    data: {
      results: [
        { id: 10, name: 'React' },
        { id: 11, name: 'Node.js' },
      ],
    },
  },
  isLoading: false,
  isError: false,
};

const initialReduxState = {
  userForm: {
    educationAndExpertise: {
      educational_institutions: [
        {
          institution: '',
          official_institution_name: '',
          highest_degree: '',
          program_name: '',
          country: '',
          files: [],
        },
      ],
      trainings: [],
      languages: [],
      publications: '',
      will_external_reviewer: false,
      technical_expertise: [],
    },
    loading: false,
  },
};

// Minimal manual mock store
// @ts-expect-error ignore
function createMockStore(state) {
  return {
    getState: () => state,
    subscribe: () => {},
    dispatch: () => {},
  };
}

describe('EducationAndExpertiseFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // @ts-expect-error ignore
    useFetchHook.default.mockImplementation((url) => {
      if (url.includes('/technical-expertises')) {
        return mockTechExpertise;
      }
      if (url.includes('/degrees')) {
        return mockDegrees;
      }
      return { data: null, isLoading: false, isError: false };
    });
  });

  function renderComponent(mode = 'create', reduxState = initialReduxState) {
    const mockStore = createMockStore(reduxState);

    const Wrapper = () => {
      const form = useForm({
        initialValues: reduxState.userForm.educationAndExpertise,
      });

      return (
        // @ts-expect-error ignore
        <Provider store={mockStore}>
          <TestProvider>
            <MemoryRouter>
              <Grid>
                <EducationAndExpertiseForm mode={mode} form={form} />
              </Grid>
            </MemoryRouter>
          </TestProvider>
        </Provider>
      );
    };

    return render(<Wrapper />);
  }

  it('renders titles and description texts', () => {
    renderComponent();

    expect(
      screen.getByText(/completeProfile.steps.educationAndExpertise.title/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /completeProfile.steps.educationAndExpertise.description/i,
      ),
    ).toBeInTheDocument();
  });

  // it('renders initial education institution fields', () => {
  //   renderComponent();

  //   expect(screen.getByLabelText(/Institute/i)).toBeInTheDocument();
  //   expect(screen.getByLabelText(/Country/i)).toBeInTheDocument();
  //   expect(
  //     screen.getByText(/Highest Educational Qualification Completed/i),
  //   ).toBeInTheDocument();
  // });

  it('adds new education institution when add button is clicked', async () => {
    renderComponent();

    const addButton = screen.getByRole('button', {
      name: /completeProfile.steps.educationAndExpertise.buttonLabel.add_education/i,
    });
    expect(addButton).toBeEnabled();

    fireEvent.click(addButton);

    await waitFor(() => {
      const instituteInputs = screen.getAllByLabelText(/Institute/i);
      expect(instituteInputs).toHaveLength(2);
    });
  });

  it('removes education institution fields when remove icon clicked', async () => {
    renderComponent();

    const addButton = screen.getByRole('button', {
      name: /completeProfile.steps.educationAndExpertise.buttonLabel.add_education/i,
    });
    fireEvent.click(addButton);

    await waitFor(() => {
      const removeIcons = screen.getAllByTestId(/remove-icon-/i);
      expect(removeIcons.length).toBeGreaterThanOrEqual(1);
      fireEvent.click(removeIcons[0]);
    });

    await waitFor(() => {
      const instituteInputs = screen.getAllByLabelText(/Institute/i);
      expect(instituteInputs).toHaveLength(1);
    });
  });

  it('renders technical expertise multi-select with fetched options', () => {
    renderComponent();

    expect(
      screen.getByText(
        /completeProfile.steps.educationAndExpertise.technicalExpertise/i,
      ),
    ).toBeInTheDocument();
  });

  it('renders training fields and languages sections with add buttons', () => {
    renderComponent();

    expect(screen.getByText(/Training & Certificates/i)).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /completeProfile.steps.educationAndExpertise.buttonLabel.addTraining/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText(/Languages & Proficiencies/i)).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /completeProfile.steps.educationAndExpertise.buttonLabel.addLanguage/i,
      }),
    ).toBeInTheDocument();
  });

  it('renders publications rich-text field', () => {
    renderComponent();

    expect(screen.getByTestId('publications-rich-text')).toBeInTheDocument();
  });

  it('shows Continue (not Complete Your Profile) since bank details is the last step', () => {
    renderComponent('create');
    expect(
      screen.getByRole('button', {
        name: /completeProfile.steps.educationAndExpertise.buttonLabel.continue/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(
        /completeProfile.steps.educationAndExpertise.buttonLabel.complete_your_profile/i,
      ),
    ).not.toBeInTheDocument();
  });

  // it('renders ORCID input and external reviewer switch', () => {
  //   renderComponent();

  //   expect(screen.getByLabelText(/orcid/i)).toBeInTheDocument();
  //   expect(
  //     screen.getByRole('checkbox', { name: /externalReviewer/i }),
  //   ).toBeInTheDocument();
  // });

  // it('renders warning alert if external reviewer switch is checked', () => {
  //   const reduxStateWithReviewer = {
  //     userForm: {
  //       educationAndExpertise: {
  //         ...initialReduxState.userForm.educationAndExpertise,
  //         will_external_reviewer: true,
  //       },
  //       loading: false,
  //     },
  //   };

  //   renderComponent('create', reduxStateWithReviewer);

  //   expect(screen.getByText(/warning/i)).toBeInTheDocument();
  //   expect(
  //     screen.getByText(
  //       /completeProfile.steps.educationAndExpertise.externaLReviewerWarning/i,
  //     ),
  //   ).toBeInTheDocument();
  // });
});
