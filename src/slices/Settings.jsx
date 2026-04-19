import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosApp from "../utils/AxiosConfig";

// ───────────────────────────────────────────
//     GET ALL SETTINGS (API CALL)
// ───────────────────────────────────────────
export const getAllSettings = createAsyncThunk(
  "settings/getAllSettings",
  async (language, { rejectWithValue }) => {
    try {
      const response = await axiosApp.get("get-system-settings", {
        headers: {
          "Content-Language": language,
        },
      });

      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Error loading settings");
    }
  }
);


const settingsSlice = createSlice({
  name: "settings",
  initialState: {
    items: {},
    loading: false,
    error: false,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder.addCase(getAllSettings.pending, (state) => {
      state.loading = true;
      state.error = false; // reset error
    });

    builder.addCase(getAllSettings.fulfilled, (state, action) => {
      state.items = action.payload;
      state.loading = false;
    });

    builder.addCase(getAllSettings.rejected, (state) => {
      state.loading = false;
      state.error = true;
    });
  },
});

export const settingsReducer = settingsSlice.reducer;
