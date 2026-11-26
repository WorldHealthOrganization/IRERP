import { useDisclosure } from '@mantine/hooks';
import { createContext, useContext } from 'react';

const initialState = {
  showDiff: false,
  toggleHistory: () => {},
};

const HistoryContext = createContext<typeof initialState>(initialState);

export function useFieldHistoryContext() {
  return useContext(HistoryContext);
}

export default function HistoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [diffState, { toggle: toggleDiffState }] = useDisclosure(false);

  return (
    <HistoryContext.Provider
      value={{
        showDiff: diffState,
        toggleHistory: toggleDiffState,
      }}
    >
      {children}
    </HistoryContext.Provider>
  );
}
