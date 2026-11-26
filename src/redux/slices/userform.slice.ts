import { createSlice } from '@reduxjs/toolkit';
import { deepCopy } from '@utils/objectUtils';
import { intialUserFormState } from '../initialStates';

export const userFormSlice = createSlice({
  name: 'userForm',
  initialState: intialUserFormState,
  reducers: {
    setUserFormLoading: (state, action) => {
      state.loading = action.payload;
      return state;
    },
    setPersonalInformation: (state, action) => {
      state.personalInformation = deepCopy(action.payload);
      return state;
    },
    setProfesssionalInformation: (state, action) => {
      state.professionalInformation = deepCopy(action.payload);
      return state;
    },
    setEducationAndExpertise: (state, action) => {
      state.educationAndExpertise = deepCopy(action.payload);
      return state;
    },
    setBankDetails: (state, action) => {
      state.bankDetails = deepCopy(action.payload);
      return state;
    },
  },
});

export const {
  setUserFormLoading,
  setPersonalInformation,
  setProfesssionalInformation,
  setEducationAndExpertise,
  setBankDetails,
} = userFormSlice.actions;

export default userFormSlice.reducer;
