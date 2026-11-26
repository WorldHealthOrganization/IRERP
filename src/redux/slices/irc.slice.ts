import { createSlice } from '@reduxjs/toolkit';
import { initialIrcState, type IRCState } from '../initialStates';

export const ircSlice = createSlice({
  name: 'irc',
  initialState: initialIrcState,
  reducers: {
    setIrcLoading: (state: IRCState, action) => {
      state.loading = action.payload;
    },
    setMyIrcs: (state: IRCState, action) => {
      state.myIrcs = action.payload;
    },

    setMyIrc: (state: IRCState, action) => {
      state.myIrc = action.payload;
    },

    setDraftIrcData: (state: IRCState, action) => {
      state.draftIrcData = action.payload;
    },
    setPendingApprovalIrc: (state: IRCState, action) => {
      state.pendingApprovalIrc = action.payload;
    },

    setActiveIrc: (state: IRCState, action) => {
      state.myActiveIrc = action.payload;
    },
  },
});

export const {
  setMyIrcs,
  setDraftIrcData,
  setIrcLoading,
  setPendingApprovalIrc,
  setActiveIrc,
  setMyIrc,
} = ircSlice.actions;

export default ircSlice.reducer;
