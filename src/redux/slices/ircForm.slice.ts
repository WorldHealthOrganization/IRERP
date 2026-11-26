import { createSlice } from '@reduxjs/toolkit';
import { deepCopy } from '@utils/objectUtils';
import { initialIrcFormState } from '../initialStates';

export const ircFormSlice = createSlice({
  name: 'ircForm',
  initialState: initialIrcFormState,
  reducers: {
    setIrcFormLoading: (state, action) => {
      state.isLoading = action.payload;
      return state;
    },
    setIrcProfileForm: (state, action) => {
      state.ircProfileForm = deepCopy(action.payload);
      return state;
    },
    setIrcDetailsForm: (state, action) => {
      state.ircDetailsForm = deepCopy(action.payload);
      return state;
    },
    setOrganogramForm: (state, action) => {
      state.ircOrganogram = deepCopy(action.payload);
      return state;
    },
    setIrcSupportingDocumentsForm: (state, action) => {
      state.ircSupportingDocumentsForm = deepCopy(action.payload);
    },
    setIrcResearchProfileForm: (state, action) => {
      state.ircResearchProfileForm = deepCopy(action.payload);
      return state;
    },
  },
});

export const {
  setIrcFormLoading,
  setIrcProfileForm,
  setIrcDetailsForm,
  setOrganogramForm,
  setIrcSupportingDocumentsForm,
  setIrcResearchProfileForm,
} = ircFormSlice.actions;

export default ircFormSlice.reducer;
