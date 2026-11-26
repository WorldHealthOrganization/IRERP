import { Action, combineReducers } from '@reduxjs/toolkit';
import platformReducer from './slices/app.slice';
import brandingReducer from './slices/branding.slice';
import followupReducer from './slices/followup.slice';
import ircReducer from './slices/irc.slice';
import ircFormReducer from './slices/ircForm.slice';
import protocolReducer from './slices/protocol.slice';
import renewalReducer from './slices/renewal.slice';
import userReducer from './slices/user.slice';
import userFormReducer from './slices/userform.slice';

const appReducer = combineReducers({
  user: userReducer,
  irc: ircReducer,
  userForm: userFormReducer,
  ircForm: ircFormReducer,
  branding: brandingReducer,
  renewal: renewalReducer,
  followup: followupReducer,
  protocol: protocolReducer,
  app: platformReducer,
});

export const rootReducers = (
  state: ReturnType<typeof appReducer> | undefined,
  action: Action,
) => {
  if (action.type === 'RESET_STORE') {
    state = undefined; // resets all slices to their initial state
  }
  return appReducer(state, action);
};
