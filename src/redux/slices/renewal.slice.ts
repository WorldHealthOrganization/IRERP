import { createSlice } from '@reduxjs/toolkit';
import { initialRenewalState } from '../initialStates';

const renewalSlice = createSlice({
  name: 'renewal',
  initialState: initialRenewalState,
  reducers: {
    setRenewalLoading: (state, action) => {
      state.loading = action.payload;
    },
    setRenewals: (state, action) => {
      state.renewals = action.payload;
    },
    setCurrentRenewal: (state, action) => {
      state.currentRenewal = action.payload;
    },
  },
});

export const { setRenewals, setCurrentRenewal, setRenewalLoading } =
  renewalSlice.actions;
export default renewalSlice.reducer;
