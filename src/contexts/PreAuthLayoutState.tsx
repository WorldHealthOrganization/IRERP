import GuestFooter from '@/layouts/guest/Footer';
import GuestHeader from '@/layouts/guest/Header';
import {
  createContext,
  PropsWithChildren,
  ReactNode,
  useCallback,
  useState,
} from 'react';

export interface IPreAuthLayoutContext {
  footerRightContent?: ReactNode | string;
  setFooterRightContent: (content: ReactNode | string) => void;
}

export interface IPreAuthLayoutState {
  footerRightContent?: ReactNode | string;
}

const initialState: IPreAuthLayoutState = {
  footerRightContent: '',
};

export const PreAuthLayoutContext = createContext({
  ...initialState,
  setFooterRightContent: (_content: ReactNode | string) => {},
});

export default function PreAuthLayoutContextProvider({
  children,
}: PropsWithChildren) {
  const [preAuthLayoutState, setPreAuthLayoutState] =
    useState<IPreAuthLayoutState>(initialState);

  const setFooterRightContent = useCallback(
    (content: ReactNode | string) => {
      setPreAuthLayoutState((prev) => ({
        ...prev,
        footerRightContent: content,
      }));
    },
    [setPreAuthLayoutState],
  );

  return (
    <PreAuthLayoutContext.Provider
      value={{ ...preAuthLayoutState, setFooterRightContent }}
    >
      <GuestHeader />
      <>{children}</>
      <GuestFooter />
    </PreAuthLayoutContext.Provider>
  );
}
