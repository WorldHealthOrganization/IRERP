import {
  IPreAuthLayoutContext,
  PreAuthLayoutContext,
} from '@contexts/PreAuthLayoutState';
import { useContext } from 'react';

export default function usePreAuthLayout(): IPreAuthLayoutContext {
  const context = useContext(PreAuthLayoutContext);
  return context;
}
