import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../utils/api";

// Keeps the message and the status code when a call fails.
const thunk = (name, call) =>
  createAsyncThunk(`stock/${name}`, async (arg, { rejectWithValue }) => {
    try {
      return await call(arg);
    } catch (error) {
      return rejectWithValue({ message: error.message, status: error.status });
    }
  });

export const fetchSummary = thunk("fetchSummary", () => api("/parts/summary"));
export const fetchParts = thunk("fetchParts", (filters) => api(`/parts?${new URLSearchParams(filters)}`));
export const fetchPart = thunk("fetchPart", (id) => api(`/parts/${id}`));
export const fetchMovements = thunk("fetchMovements", (filters) => api(`/movements?${new URLSearchParams(filters)}`));
export const savePart = thunk("savePart", ({ id, ...body }) => (id ? api(`/parts/${id}`, { method: "PUT", body }) : api("/parts", { method: "POST", body })));
export const deletePart = thunk("deletePart", (id) => api(`/parts/${id}`, { method: "DELETE" }));
export const recordMovement = thunk("recordMovement", (body) => api("/movements", { method: "POST", body }));

// Shows the result of the newest request only, even if an older one finishes later.
const loadInto = (builder, action, save) =>
  builder
    .addCase(action.pending, (state, { meta }) => {
      state.latest[action.typePrefix] = meta.requestId;
      state.error = null;
    })
    .addCase(action.fulfilled, (state, { meta, payload }) => {
      if (state.latest[action.typePrefix] === meta.requestId) save(state, payload);
    })
    .addCase(action.rejected, (state, { meta, payload }) => {
      if (state.latest[action.typePrefix] === meta.requestId) state.error = payload.message;
    });

const stockSlice = createSlice({
  name: "stock",
  initialState: { summary: null, parts: null, categories: [], part: null, movements: null, error: null, latest: {} },
  reducers: {
    // Each page calls this when it opens, so nothing from the last page is shown.
    clearView: (state) => {
      state.part = null;
      state.parts = null;
      state.movements = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    loadInto(builder, fetchSummary, (state, payload) => { state.summary = payload; });
    loadInto(builder, fetchParts, (state, payload) => {
      state.parts = payload.parts;
      state.categories = payload.categories;
    });
    loadInto(builder, fetchPart, (state, payload) => { state.part = payload; });
    loadInto(builder, fetchMovements, (state, payload) => { state.movements = payload; });
    builder
      // Update the page only if it still shows the same part.
      .addCase(savePart.fulfilled, (state, { payload }) => {
        if (state.part?._id === payload._id) state.part = payload;
      })
      .addCase(recordMovement.fulfilled, (state, { payload }) => {
        if (state.part?._id !== payload.part._id) return;
        state.part = payload.part;
        state.movements = [payload.movement, ...(state.movements ?? [])];
      });
  },
});

export const { clearView } = stockSlice.actions;
export default stockSlice.reducer;
