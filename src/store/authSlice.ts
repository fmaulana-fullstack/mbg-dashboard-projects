import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '@/contexts/AuthContext';

// Define the auth state interface
interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

// Define the initial state
const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
};

// Create the auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    // Set auth error
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    // Login success
    loginSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
      // Login success action dispatched
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isLoading = false;
      state.error = null;
      
      // State updated after login
    },
    
    // Update user data
    updateUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    
    // Update token
    updateToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
    
    // Refresh session - updates both user and potentially the token
    refreshSession: (state, action: PayloadAction<{ user: User; token?: string }>) => {
      state.user = action.payload.user;
      if (action.payload.token) {
        state.token = action.payload.token;
      }
      state.error = null;
    },
    
    // Logout
    logout: (state) => {
      // Logout action dispatched, clearing state
      state.user = null;
      state.token = null;
      state.error = null;
      
      // State cleared after logout
    },
  },
});

// Export actions and reducer
export const { 
  setLoading, 
  setError, 
  loginSuccess, 
  updateUser, 
  updateToken,
  refreshSession,
  logout 
} = authSlice.actions;

export default authSlice.reducer;
