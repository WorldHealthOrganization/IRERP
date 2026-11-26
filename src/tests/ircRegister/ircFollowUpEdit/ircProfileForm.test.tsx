import { TestProvider } from '@/tests/component/TestProvider';
import { AppShell } from '@mantine/core';
import IrcProfileFormPendingApproval from '@pages/auth/ircRegister/ircFollowUpEdit/ircProfileForm';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock withForm HOC correctly
// vi.mock('@hocs/withForm', () => ({
//   __esModule: true,
//   default: vi.fn().mockImplementation(() => {
//     return function WithFormWrapper(props: any) {
//       const Component = props.Component;
//       return <Component {...props} />;
//     };
//   }),
// }));

// Mock the child component
vi.mock('@pages/auth/ircRegister/IrcProfile', () => ({
  IrcProfileFields: () => (
    <div data-testid="irc-profile-fields">IRC Profile Fields</div>
  ),
}));

// // Mock initial states
// vi.mock('@/redux/initialStates', () => ({
//   initialIrcFormState: {
//     ircProfileForm: {
//       name: '',
//       address: '',
//     },
//   },
//   initialIrcState: {},
//   initialFollowUpState: {},
// }));

// // Mock validation schema
// vi.mock('@/validations/irc.validation', () => ({
//   institutionalProfileSchema: vi.fn(() => ({})),
// }));

// // Mock submit handler
// vi.mock('../utils/ircProfile.utils', () => ({
//   submitHandler: vi.fn(),
// }));

// // Mock deep copy utility
// vi.mock('@utils/objectUtils', () => ({
//   deepCopy: (obj: any) => JSON.parse(JSON.stringify(obj)),
// }));

describe('IrcProfileFormPendingApproval', () => {
  it('renders the wrapped form component', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <IrcProfileFormPendingApproval />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
    expect(screen.getByTestId('irc-profile-fields')).toBeInTheDocument();
  });
});
