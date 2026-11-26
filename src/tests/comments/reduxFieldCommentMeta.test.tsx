import { initialProtocolState } from '@/redux/initialStates';
import { setProtocolView } from '@/redux/slices/protocol.slice';
import { store } from '@/redux/store';
import ReduxFieldBaseWrapper from '@components/protocol/ReduxFieldBaseWrapper';
import useFieldCommentMeta from '@hooks/comments/useFieldCommentMeta';
import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { MantineProvider } from '@mantine/core';
import { act, render, renderHook, screen } from '@testing-library/react';
import { deepCopy } from '@utils/objectUtils';
import { PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@hooks/comments/usePageComments', () => ({
  usePageComments: () => [
    { limitation_and_bias: 1 },
    { isFetched: true, isLoading: false },
  ],
}));
vi.mock('@hooks/comments/useCommentEnabled', () => ({
  default: () => [{ limitation_and_bias: true }, { isLoading: false }],
}));
vi.mock('@hooks/comments/useCommentFlagged', () => ({
  default: () => [{ limitation_and_bias: true }, { isLoading: false }],
}));

function Wrapper({ children }: PropsWithChildren) {
  return (
    <Provider store={store}>
      <MantineProvider>
        <MemoryRouter initialEntries={['/auth/protocol/edit/2702/methodology']}>
          <Routes>
            <Route path="/auth/protocol/:type/:id/:step" element={children} />
          </Routes>
        </MemoryRouter>
      </MantineProvider>
    </Provider>
  );
}

function MetaProbe({ reference }: { reference: string }) {
  const meta = useFieldCommentMeta(reference);
  return (
    <ReduxFieldBaseWrapper meta={meta}>
      <span data-testid="meta">{JSON.stringify(meta)}</span>
    </ReduxFieldBaseWrapper>
  );
}

describe('protocol field comment meta', () => {
  it('should keep comment meta after protocol view is replaced', () => {
    render(<MetaProbe reference="limitation_and_bias" />, { wrapper: Wrapper });
    const expected = JSON.stringify({
      comments: 1,
      withComment: true,
      withFlagged: true,
    });
    expect(screen.getByTestId('meta')).toHaveTextContent(expected);

    act(() => {
      store.dispatch(setProtocolView(deepCopy(initialProtocolState.form)));
    });

    expect(screen.getByTestId('meta')).toHaveTextContent(expected);
  });

  it('should not write comment meta into the redux form state', () => {
    const before = deepCopy(store.getState().protocol.form.methodology);
    const { result } = renderHook(() => useInitializeComments('methodology'), {
      wrapper: Wrapper,
    });

    expect(result.current.isLoading).toBe(false);
    expect(store.getState().protocol.form.methodology).toEqual(before);
  });
});
