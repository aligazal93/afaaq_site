import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";
import axiosApp from "../utils/AxiosConfig";

export const toggleFavorite = createAsyncThunk(
  "FavoriteSlice/toggleFavorite",
  async (itemData, { rejectWithValue, getState }) => {
    const token = getState().auth.token;
    const itemId = typeof itemData === "object" ? itemData.id : itemData;
    if (!token) return rejectWithValue("لا يوجد توكن.");

    try {
      const response = await axiosApp.post(
        "manage-favourite",
        { item_id: itemId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "API-TOKEN": token,
          },
        }
      );

      if (response.data) {
        return {
          message: response.data.message,
          product: typeof itemData === "object" ? itemData : { id: itemId },
        };
      } else {
        return rejectWithValue("فشل في تعديل المفضلة.");
      }
    } catch (error) {
      console.error("❌ toggleFavorite error full:", error);
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "حدث خطأ، يرجى المحاولة مجددًا."
      );
    }
  }
);

export const getFavoritesList = createAsyncThunk(
  "FavoriteSlice/getFavoritesList",
  async (_, { rejectWithValue, getState }) => {
    const token = getState().auth.token;
    try {
      const response = await axiosApp.get("get-favourite-item", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data && response.data.data?.data) {
        return response.data.data.data;
      } else {
        return rejectWithValue(response.data?.message || "فشل في جلب المفضلة.");
      }
    } catch (error) {
      console.error("❌ Error in getFavoritesList full error:", error);

      // fallback على أي رسالة متاحة
      const msg =
        error.response?.data?.message ||
        error.message ||
        "حدث خطأ أثناء جلب المفضلة.";
      return rejectWithValue(msg);
    }
  }
);

const savedFavorites = JSON.parse(localStorage.getItem("favData"))?.list || [];

const initialState = {
  list: savedFavorites,
  loading: false,
  error: null,
  favoritesCount: savedFavorites.length,
};

const FavoriteSlice = createSlice({
  name: "favorite",
  initialState,
  extraReducers: (builder) => {
    builder
      // Get Favorites
      .addCase(getFavoritesList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFavoritesList.fulfilled, (state, action) => {
        state.list = action.payload;
        state.loading = false;
        localStorage.setItem("favData", JSON.stringify({ list: state.list }));
        state.favoritesCount = state.list.length;
      })
      .addCase(getFavoritesList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(toggleFavorite.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        state.loading = false;
        const product = action.payload.product;
        const index = state.list.findIndex((item) => item.id === product.id);
        if (index >= 0) {
          state.list.splice(index, 1);
        } else {
          state.list.push({ ...product, is_liked: true });
        }

        localStorage.setItem("favData", JSON.stringify({ list: state.list }));
        state.favoritesCount = state.list.length;

        if (action.payload.message) {
          toast.success(action.payload.message);
        }
      })
      .addCase(toggleFavorite.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "حدث خطأ في تعديل المفضلة.";
        console.error("❌ toggleFavorite rejected:", action.payload);
      });
  },
});

export default FavoriteSlice.reducer;
export const favoriteReducer = FavoriteSlice.reducer;
