import DefaultLogo from '@/assets/logo.svg';
import { IListReponse } from '@/interface/api.interface';
import { TAppSetting } from '@/validations/appSetting.validation';
import { TPlatformConfiguration } from '@/validations/platform.validation';
import cax from '@libs/cax';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface IBrandingState {
  brandingData: TPlatformConfiguration | null;
  loading: boolean;
  error: string | null;
  lastFetchAttempt: number | null;
  retryable: boolean;
}

const transformBrandingData = (data: TAppSetting[]): TPlatformConfiguration => {
  const brandingDataState = data.reduce((acc, curr) => {
    const key = (
      curr.field_key as string
    ).toLowerCase() as keyof TPlatformConfiguration;
    const value: string | boolean | undefined = curr.field_value as
      string | boolean | undefined;

    if (key) {
      // @ts-expect-error Fix later
      acc[key] = value;
    }
    return acc;
  }, {} as TPlatformConfiguration);

  if (!brandingDataState?.logo_first) {
    brandingDataState.logo_first = DefaultLogo;
  }
  if (!brandingDataState?.erc_name) {
    brandingDataState.erc_name = 'IRC';
  }
  return brandingDataState;
};

const extractErrorInfo = (
  error: unknown,
): { message: string; retryable: boolean } => {
  if (!error) {
    return { message: 'Unknown error occurred', retryable: true };
  }

  if (typeof error === 'string') {
    return {
      message: error,
      retryable: isRetryableError(error),
    };
  }

  let errorMessage = 'Unknown error occurred';
  let statusCode: number | undefined;

  if (error && typeof error === 'object') {
    const errorObj = error as Record<string, unknown>;
    if (errorObj.response && typeof errorObj.response === 'object') {
      const response = errorObj.response as Record<string, unknown>;

      if (typeof response.status === 'number') {
        statusCode = response.status;
      }

      if (response.data && typeof response.data === 'object') {
        const data = response.data as Record<string, unknown>;
        if (typeof data.error === 'string') {
          errorMessage = data.error;
        } else if (typeof data.message === 'string') {
          errorMessage = data.message;
        }
      }

      if (
        errorMessage === 'Unknown error occurred' &&
        typeof response.statusText === 'string'
      ) {
        errorMessage = response.statusText;
      }
    }

    if (
      errorMessage === 'Unknown error occurred' &&
      typeof errorObj.message === 'string'
    ) {
      errorMessage = errorObj.message;
    }

    if (typeof errorObj.name === 'string') {
      const name = errorObj.name.toLowerCase();
      if (name.includes('network') || name.includes('cors')) {
        errorMessage = `${errorObj.name}: ${errorMessage}`;
      }
    }
  }

  let userFriendlyMessage = errorMessage;

  if (statusCode) {
    switch (statusCode) {
      case 500:
        userFriendlyMessage =
          'Server error (500): Internal server error. Please try again later.';
        break;
      case 502:
        userFriendlyMessage =
          'Server error (502): Bad gateway. Please try again later.';
        break;
      case 503:
        userFriendlyMessage =
          'Server error (503): Service temporarily unavailable.';
        break;
      case 504:
        userFriendlyMessage =
          'Server error (504): Gateway timeout. Please try again later.';
        break;
      default:
        if (statusCode >= 500) {
          userFriendlyMessage = `Server error (${statusCode}): ${errorMessage}`;
        }
    }
  } else {
    const lowerMessage = errorMessage.toLowerCase();

    if (
      lowerMessage.includes('net::err') ||
      lowerMessage.includes('network error') ||
      lowerMessage.includes('failed to fetch')
    ) {
      userFriendlyMessage =
        'Network connection error. Please check your internet connection.';
    } else if (lowerMessage.includes('cors')) {
      userFriendlyMessage =
        'Cross-origin request blocked. Please contact support.';
    } else if (lowerMessage.includes('timeout')) {
      userFriendlyMessage = 'Request timeout. Please try again.';
    }
  }

  return {
    message: userFriendlyMessage,
    retryable: isRetryableError(errorMessage, statusCode),
  };
};

const isRetryableError = (
  errorInput: string | unknown,
  statusCode?: number,
): boolean => {
  if (statusCode && [500, 502, 503, 504].includes(statusCode)) {
    return false;
  }
  const errorMessage =
    typeof errorInput === 'string' ? errorInput : String(errorInput || '');
  const errorLower = errorMessage.toLowerCase();

  const nonRetryablePatterns = [
    'server error',
    'net::err',
    'network error',
    'cors',
    'failed to fetch',
    'connection refused',
    'timeout',
  ];

  return !nonRetryablePatterns.some((pattern) => errorLower.includes(pattern));
};

const initialState: IBrandingState = {
  brandingData: null,
  loading: false,
  error: null,
  lastFetchAttempt: null,
  retryable: true,
};

export const fetchBrandingData = createAsyncThunk<
  TAppSetting[],
  { group_name?: string },
  { rejectValue: { message: string; retryable: boolean } }
>(
  'branding/fetchBrandingData',
  async ({ group_name = 'branding' }, { rejectWithValue }) => {
    try {
      const query = group_name
        ? `?limit=all&group_name=${group_name}`
        : '?limit=all';

      const response = await cax(null, { noAuth: true })
        .get(`/app-settings/${query}`)
        .then((res) => {
          return res.data as IListReponse<TAppSetting>;
        });

      return response.data.results;
    } catch (error: unknown) {
      const { message, retryable } = extractErrorInfo(error);
      return rejectWithValue({ message, retryable });
    }
  },
);

const brandingSlice = createSlice({
  name: 'branding',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
      state.retryable = true;
    },
    resetBrandingState(state) {
      state.brandingData = null;
      state.loading = false;
      state.error = null;
      state.lastFetchAttempt = null;
      state.retryable = true;
    },
    fetchBrandingStart(state) {
      state.loading = true;
      state.error = null;
      state.lastFetchAttempt = Date.now();
    },
    fetchBrandingSuccess(state, action: PayloadAction<TAppSetting[]>) {
      state.brandingData = transformBrandingData(action.payload);
      state.loading = false;
      state.error = null;
      state.retryable = true;
    },
    fetchBrandingFailure(state, action: PayloadAction<string>) {
      state.error = action.payload;
      state.loading = false;
      state.retryable = isRetryableError(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBrandingData.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.lastFetchAttempt = Date.now();
      })
      .addCase(fetchBrandingData.fulfilled, (state, action) => {
        state.brandingData = transformBrandingData(action.payload);
        state.loading = false;
        state.error = null;
        state.retryable = true;
      })
      .addCase(fetchBrandingData.rejected, (state, action) => {
        const payload = action.payload;
        if (
          payload &&
          typeof payload === 'object' &&
          'message' in payload &&
          'retryable' in payload
        ) {
          state.error = payload.message;
          state.retryable = payload.retryable;
        } else {
          const errorMessage = action.error?.message || 'Unknown error';
          state.error = errorMessage;
          state.retryable = isRetryableError(errorMessage);
        }
        state.loading = false;
      });
  },
});

export const {
  clearError,
  resetBrandingState,
  fetchBrandingStart,
  fetchBrandingSuccess,
  fetchBrandingFailure,
} = brandingSlice.actions;

export default brandingSlice.reducer;
