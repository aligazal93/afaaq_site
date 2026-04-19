import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosApp from "../utils/AxiosConfig";

export const getAllCategories = createAsyncThunk(
  "categories/getAllCategories",
  async (_, { rejectWithValue }) => {
    try {
      const savedLang = localStorage.getItem("appLanguage") || "ar";

      const response = await axiosApp.get("get-categories", {
        // headers: {
        //   "Content-Language": savedLang,
        // },
        timeout: 5000,
      });

      return response.data?.data?.data || [];
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const categoriesSlice = createSlice({
  name: "categories",
  initialState: {
    items: [],
    loading: false,
    error: false,
  },
  reducers: {
    clearCategories(state) {
      state.items = [];
      state.loading = false;
      state.error = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllCategories.pending, (state) => {
        state.loading = true;
        state.error = false;
      })
      .addCase(getAllCategories.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(getAllCategories.rejected, (state) => {
        state.loading = false;
        state.error = true;
      });
  },
});

export const { clearCategories } = categoriesSlice.actions;
export const categoriesReducer = categoriesSlice.reducer;
