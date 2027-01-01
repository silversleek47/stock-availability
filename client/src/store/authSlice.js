import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../utils/api";

export const loadUser = createAsyncThunk("auth/loadUser", () => api("/auth/me"));
export const login = createAsyncThunk("auth/login", (form) => api("/auth/login", { method: "POST", body: form }));
export const register = createAsyncThunk("auth/register", (form) => api("/auth/register", { method: "POST", body: form }));
export const logout = createAsyncThunk("auth/logout", () => api("/auth/logout", { method: "POST" }));

const setUser = (state, action) => {
  state.user = action.payload.user;
  state.ready = true;
};
const clearUser = (state) => {
  state.user = null;
  state.ready = true;
};

const authSlice = createSlice({
  name: "auth",
  // ready turns true once we know whether someone is logged in.
  initialState: { user: null, ready: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadUser.fulfilled, setUser)
      .addCase(loadUser.rejected, clearUser)
      .addCase(login.fulfilled, setUser)
      .addCase(register.fulfilled, setUser)
      .addCase(logout.fulfilled, clearUser)
      // Any call refused with 401 means the login has expired.
      .addMatcher((action) => action.type.endsWith("/rejected") && action.payload?.status === 401, clearUser);
  },
});

export default authSlice.reducer;
