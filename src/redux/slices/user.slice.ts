import { createSlice } from '@reduxjs/toolkit';
import { initialUserState } from '../initialStates';

export const userSlice = createSlice({
  name: 'user',
  initialState: initialUserState,
  reducers: {
    setProfile: (state, action) => {
      state.profile = action.payload;
      return state;
    },
  },
});

export const { setProfile } = userSlice.actions;

export default userSlice.reducer;
