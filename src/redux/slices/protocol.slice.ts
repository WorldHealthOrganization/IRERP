import { FieldsMap } from '@/interface/fields.interface';
import { createSlice } from '@reduxjs/toolkit';
import { deepCopy } from '@utils/objectUtils';
import { initialProtocolState } from '../initialStates';
import { type RootState } from '../store';

const protocolSlice = createSlice({
  name: 'protocol',
  initialState: initialProtocolState,
  reducers: {
    updateProtocolFormLoading: (state, action) => {
      state.meta.isFormLoading = action.payload;
    },
    updateProtocolViewLoading: (state, action) => {
      state.meta.isViewLoading = action.payload;
    },
    setView: (state, action) => {
      state.form = action.payload;
    },
    setViewPage: (
      state,
      action: {
        payload: {
          page: keyof typeof state.form;
          data: FieldsMap;
        };
      },
    ) => {
      if (action.payload?.page in state.form) {
        // @ts-expect-error TypeScript error due to dynamic key access
        state.form[action.payload.page] = action.payload.data;
      }
    },
    updateForm: (
      state,
      action: {
        payload: {
          page: keyof typeof state.form;
          data: FieldsMap;
        };
      },
    ) => {
      if (state.form[action.payload.page]) {
        // @ts-expect-error TypeScript error due to dynamic key access
        state.form[action.payload.page] = action.payload.data;
      }
    },
    // Return a fresh state (Immer accepts a returned value); assigning into the
    // draft makes TypeScript instantiate WritableDraft of this huge type
    resetProtocolView: (state) => ({
      ...state,
      form: deepCopy(initialProtocolState.form),
      meta: deepCopy(initialProtocolState.meta),
    }),
  },
});

export const {
  updateForm: updateProtocolForm,
  updateProtocolFormLoading,
  updateProtocolViewLoading,
  setView: setProtocolView,
  setViewPage: setProtocolViewPage,
  resetProtocolView,
} = protocolSlice.actions;
export const selectProtocol = (state: RootState) => state.protocol;
export const selectProtocolReview = (state: RootState) => state.protocol.form;
export const selectProtocolMeta = (state: RootState) => state.protocol.meta;

export default protocolSlice.reducer;
