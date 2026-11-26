import { createSlice } from '@reduxjs/toolkit';
import { initialFollowUpState } from '../initialStates';

const followupSlice = createSlice({
  name: 'followup',
  initialState: initialFollowUpState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setFollowUps: (state, action) => {
      state.followUps = action.payload;
    },
    updateFollowUp: (state, action) => {
      state.followUps = state.followUps.map((followUp) => {
        if (String(followUp.id) === String(action.payload.id)) {
          return { ...followUp, ...action.payload };
        }
        return followUp;
      });
    },
    updateFollowUpError: (state, action) => {
      state.followUps = state.followUps.map((followUp) => {
        if (String(followUp.id) === String(action.payload.id)) {
          return {
            ...followUp,
            errors: { ...followUp?.errors, ...action.payload.errors },
          };
        }
        return followUp;
      });
    },
    setPendingFollowUpFields: (state, action) => {
      state.pendingFields = action.payload;
    },
    setAlreadyFixedFields: (state, action) => {
      state.alreadyFixedFields = action.payload;
    },
    setFixedFollowUpFields: (state, action) => {
      if (Array.isArray(action.payload)) {
        state.fixedFields = action.payload;
      } else {
        const index = state.fixedFields.findIndex(
          (field) => field.id === action.payload.id,
        );
        if (index !== -1) {
          state.fixedFields.splice(index, 1);
        }
        state.fixedFields = state.fixedFields.concat(action.payload);
      }
    },
    removeFixedFollowUpFields: (state, action) => {
      state.fixedFields = state.fixedFields.filter(
        (field) => String(field.id) !== String(action.payload),
      );
    },
    updatePendingField: (state, action) => {
      state.pendingFields = state.pendingFields.map((field) => {
        if (field.id === action.payload.id) {
          return { ...field, ...action.payload };
        }
        return field;
      });
    },
    resetFollowUps: (state) => {
      state.followUps = state.followUps.map((followUp) => {
        return { ...followUp, status: 'pending', irc_feedback: '' };
      });
      state.pendingFields = state.pendingFields.map((field) => {
        return {
          ...field,
          status: 'pending',
          irc_feedback: '',
          updated_value: {},
        };
      });
      state.fixedFields = [];
    },
  },
});

export const {
  setLoading: setFollowUpsLoading,
  setFollowUps,
  setPendingFollowUpFields,
  setAlreadyFixedFields,
  setFixedFollowUpFields,
  updatePendingField,
  removeFixedFollowUpFields,
  updateFollowUp,
  resetFollowUps,
  updateFollowUpError,
} = followupSlice.actions;

export default followupSlice.reducer;
