import { AppShell } from '@mantine/core';
import IrcProfileForms from '@pages/auth/ircRegister/IrcProfile';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// vi.mock('@hooks/useIrc', () => ({
//   useIrc: () => ({
//     data: {
//       data: {
//         is_new_irc: false,
//         irc_registration_document: ['some-doc'],
//       },
//     },
//   }),
// }));

describe('Irc profile page', () => {
  const renderIrcProfileWithType = (type: string) => {
    render(
      <TestProvider>
        <MemoryRouter initialEntries={[`/somepath/${type}`]}>
          <AppShell>
            <Routes>
              <Route path="/somepath/:type" element={<IrcProfileForms />} />
            </Routes>
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('check title', async () => {
    renderIrcProfileWithType('create'); // some type other than 'update' or 'renew'
    expect(
      await screen.findByText(/completeIrcRegister.title/i),
    ).toBeInTheDocument();
  }, 1000000);
  test('authority letter text check', async () => {
    renderIrcProfileWithType('create'); // some type other than 'update' or 'renew'
    expect(
      await screen.findByText('Authority Letter Upload'),
    ).toBeInTheDocument();
  });
  test('authority letter label check', async () => {
    renderIrcProfileWithType('create'); // some type other than 'update' or 'renew'
    expect(
      await screen.findByText('Upload Authority Letter'),
    ).toBeInTheDocument();
  });

  test('renders authority letter sample download link', async () => {
    renderIrcProfileWithType('create');
    const link = await screen.findByTestId('authority-letter-sample-download');
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('download', 'Authority Letter Sample.docx');
    expect(link.getAttribute('href')).toBeTruthy();
  });

  test('renders IrcLetterUpload when type is not update or renew', async () => {
    renderIrcProfileWithType('create');
    expect(await screen.findByTestId('irc-letter-upload')).toBeInTheDocument();
  });
  test('renders IrcLetterUpload when type is update ', async () => {
    renderIrcProfileWithType('update');
    expect(await screen.findByTestId('post-approval')).toBeInTheDocument();
  });
  // test('check letter upload title', async () => {
  //   renderIrcProfileWithType('update'); // some type other than 'update' or 'renew'
  //   expect(
  //     await screen.findByText('Proof of Registration'),
  //   ).toBeInTheDocument();
  // });
  // test('renders postApproval when type is not update or renew', async () => {
  //   renderIrcProfileWithType('update');
  //   expect(await screen.findByTestId('authority-letter')).toBeInTheDocument();
  // });

  // test('check letter upload label', async () => {
  //   renderIrcProfileWithType('onboard'); // some type other than 'update' or 'renew'
  //    sc
  //   expect(
  //     await screen.findByLabelText('Upload Proof of Registration'),
  //   ).toBeInTheDocument();
  // });
  //postApproval.tsx testing...
  test('institution detail title check', async () => {
    renderIrcProfileWithType('update'); // some type other than 'update' or 'renew'
    expect(await screen.findByText('Institution Details')).toBeInTheDocument();
  });
  test('institution detail name check', async () => {
    renderIrcProfileWithType('update'); // some type other than 'update' or 'renew'
    expect(await screen.findByText('Institution name')).toBeInTheDocument();
  });
  test('legal nature name check', async () => {
    renderIrcProfileWithType('update'); // some type other than 'update' or 'renew'
    expect(
      await screen.findByText('Legal Nature of Institution'),
    ).toBeInTheDocument();
  });
  test('type of instituion text check', async () => {
    renderIrcProfileWithType('update'); // some type other than 'update' or 'renew'
    expect(await screen.findByText('Type of Institution')).toBeInTheDocument();
  });
});
