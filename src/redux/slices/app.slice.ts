import { createSlice } from '@reduxjs/toolkit';
import { RootState } from '../store';

export interface AppStates {
  isLoading: boolean;
  platformCountryCode: string | null;
  platformCountry: string | null;
  platformNationality: string | null;
}

const appSlice = createSlice({
  name: 'app',
  initialState: {
    isLoading: true,
    platformCountryCode: null,
    platformCountry: null,
    platformNationality: null,
  } as AppStates,
  reducers: {
    setIsPlatformLoading(state, action) {
      state.isLoading = action.payload;
    },
    setPlatformCountry(state, action) {
      state.platformCountry = ((action.payload as string) || '')?.toUpperCase();
    },
    setPlatformCountryCode(state, action) {
      state.platformCountryCode = (
        (action.payload as string) || ''
      )?.toUpperCase();
    },
    setPlatformNationality(state, action) {
      state.platformNationality = (
        (action.payload as string) || ''
      )?.toUpperCase();
    },
  },
});

export const {
  setIsPlatformLoading,
  setPlatformCountry,
  setPlatformCountryCode,
  setPlatformNationality,
} = appSlice.actions;

export const appSelector = (state: RootState) => state.app;

export default appSlice.reducer;
