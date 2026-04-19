import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosApp from "../utils/AxiosConfig";
import toast from "react-hot-toast";

// Async thunk
export const getLanguageFiles = createAsyncThunk(
  "appLanguage/getAppLanguage",
  async (_, { rejectWithValue }) => {
    try {
      const savedLang = localStorage.getItem("appLanguage") || "ar";
      const response = await axiosApp.get("get-languages", {
        params: { language_code: savedLang, type: "web" },
      });
      if (!response.data.data) {
        return rejectWithValue(response.data.message);
      }

      return response.data.data;
    } catch (error) {
      // لو فيه مشكلة في الريكوست نفسه
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong"
      );
    }
  }
);

const LanguageSlice = createSlice({
  name: "appLanguage",
  initialState: {
    items: [],
    loading: false,
    error: false,
  },
  extraReducers: (builder) => {
    builder.addCase(getLanguageFiles.pending, (state) => {
      state.loading = true;
      state.error = false;
    });
    builder.addCase(getLanguageFiles.fulfilled, (state, action) => {
      state.items = action.payload;
      state.loading = false;
    });
    builder.addCase(getLanguageFiles.rejected, (state, action) => {
      state.loading = false;
      state.error = true;
      toast.error(action.payload || "Failed to load language file");
    });
  },
});

export const AppLanguageReducer = LanguageSlice.reducer;
