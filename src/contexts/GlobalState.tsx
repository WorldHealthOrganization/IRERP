import { TLoginResponse } from '@/validations/auth.validation';
import { TUser } from '@/validations/user.validation';
import { setGlobalSetLogin } from '@libs/cax';
import { useMantineColorScheme } from '@mantine/core';
import { useHotkeys, useLocalStorage } from '@mantine/hooks';
import { produce } from 'immer';
import React, { useEffect } from 'react';

interface IState {
  access: string | null;
  refresh: string | null;
  user: TUser | null | undefined;
}

const initialState: IState = {
  access: localStorage.getItem(__APP__.tokenKey) || null,
  refresh: localStorage.getItem(__APP__.refreshTokenKey) || null,
  user: undefined,
};

export interface IGlobalContext extends IState {
  setUser: (user: TUser | null | undefined) => void;
  setLogin: (payload: TLoginResponse) => void;
  setLogout: () => void;
  setAccessToken: (val: string | ((prevState: string) => string)) => void;
  setRefreshToken: (val: string | ((prevState: string) => string)) => void;
}

export const GlobalContext = React.createContext<IGlobalContext>({
  ...initialState,
  setUser() {},
  setLogin() {},
  setLogout() {},
  setAccessToken() {},
  setRefreshToken() {},
});

const globalStateReducer = produce(
  (
    state: IState,
    action: {
      type: string;
      payload?: unknown;
    },
  ) => {
    switch (action.type) {
      case 'SET_USER':
        state.user = action.payload as TUser;
        break;
      case 'SET_LOGIN': {
        const payload = action.payload as {
          access: string;
          refresh: string;
          active_role: string;
        };
        state.access = payload.access;
        state.refresh = payload.refresh;
        state.user = undefined;
        break;
      }
      case 'SET_LOGOUT': {
        state.access = null;
        state.refresh = null;
        state.user = null;
        break;
      }
      default:
        break;
    }
  },
);

export default function GlobalStateProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = React.useReducer(globalStateReducer, initialState);
  const { toggleColorScheme } = useMantineColorScheme();
  const [accessToken, setAccessToken] = useLocalStorage({
    key: __APP__.tokenKey,
    defaultValue: '',
    serialize: (value: string) => value,
  });
  const [refreshToken, setRefreshToken] = useLocalStorage({
    key: 'irerp_refresh',
    defaultValue: '',
    serialize: (value: string) => value,
  });

  useEffect(() => {
    if (accessToken && refreshToken) {
      dispatch({
        type: 'SET_LOGIN',
        payload: {
          access: accessToken,
          refresh: refreshToken,
        },
      });
    }
  }, []);

  useHotkeys([['mod+k', () => toggleColorScheme()]]);

  const setUser = React.useCallback(
    (user: TUser | null | undefined) => {
      dispatch({ type: 'SET_USER', payload: user });
    },
    [dispatch],
  );

  const setLogin = React.useCallback(
    (payload: TLoginResponse) => {
      dispatch({ type: 'SET_LOGIN', payload });
      if ('access' in payload) {
        setAccessToken(payload?.access);
      }
      if ('refresh' in payload) {
        setRefreshToken(payload?.refresh);
      }
    },
    [dispatch],
  );

  useEffect(() => {
    setGlobalSetLogin(setLogin);
  }, [setLogin]);

  const setLogout = React.useCallback(() => {
    dispatch({ type: 'SET_LOGOUT' });
    setAccessToken('');
    setRefreshToken('');
  }, [dispatch]);

  return (
    <GlobalContext.Provider
      value={{
        ...state,
        setUser,
        setLogin,
        setLogout,
        setAccessToken,
        setRefreshToken,
      }}
    >
      <>{children}</>
    </GlobalContext.Provider>
  );
}
