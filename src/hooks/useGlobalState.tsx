import React from 'react';
import { GlobalContext, IGlobalContext } from '../contexts/GlobalState';

export default function useGlobalState(): IGlobalContext {
  return React.useContext(GlobalContext);
}
