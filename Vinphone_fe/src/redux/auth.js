import { createSlice } from "@reduxjs/toolkit";

export const authSlice = createSlice({
  name: "auth",
  initialState: {
    isAuthenticated: false,
    account: {},
  },
  
  reducers: {
    login: (state, action) => {
      state.isAuthenticated = true;
      state.account = action.payload;
    },

    logout: (state) => {
      state.isAuthenticated = false;
      state.account = {};
    }

  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
