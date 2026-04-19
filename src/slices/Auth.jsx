import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosApp from '../utils/AxiosConfig';
import toast from 'react-hot-toast';
import { requestPermission } from '../utils/firebase';

export const verifyCode = createAsyncThunk(
  'auth/verifyCode',
  async ({ otp, number, fcm_id }, { rejectWithValue }) => {
    try {
      const params = {
        otp: otp.join(''),
        number: String(number),
        fcm_id: fcm_id || null,
        platform_type: 'Android',
      };
      const response = await axiosApp.get('verify-otp', { params });
      const data = response.data;

      if (data.error) {
        toast.error(data.message || 'فشل التحقق من الكود');
        return rejectWithValue(data.message);
      }

      localStorage.setItem('token', JSON.stringify(data.token));
      localStorage.setItem('user', JSON.stringify(data.data));
      toast.success(data.message || 'تم تسجيل الدخول بنجاح');

      return {
        token: data.token,
        user: data.data,
        fcm_id,
      };
    } catch (error) {
      const message =
        error?.response?.data?.message || 'حدث خطأ أثناء التحقق من الكود';
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (formData, { rejectWithValue, getState }) => {
    try {
      const { token } = getState().auth;
      const savedLanguage = localStorage.getItem('appLanguage') || 'ar';

      const response = await axiosApp.post('update-profile', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
          'Content-Language': savedLanguage,
          'API-TOKEN': token,
        },
      });

      const data = response.data;

      if (data.error) {
        // toast.error(data.message);
        return rejectWithValue(data.message); // ✅ وقف التنفيذ
      }

      localStorage.setItem('user', JSON.stringify(data.data));

      return {
        user: data.data,
        message: data.message,
      };
    } catch (error) {
      const message =
        error?.response?.data?.message || 'فشل تحديث الملف الشخصي';
      toast.error(message);
      return rejectWithValue(message);
    }
  },
);

const storedUser = localStorage.getItem('user');
const storedToken = localStorage.getItem('token');

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: storedToken ? JSON.parse(storedToken) : null,
    user: storedUser ? JSON.parse(storedUser) : null,
    fcm_id: localStorage.getItem('fcm_id') || null,
    isLoading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.fcm_id = null;
      state.isLoading = false;
      state.error = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('fcm_id');
      toast.success('تم تسجيل الخروج بنجاح');
    },
    setFcmId: (state, action) => {
      state.fcm_id = action.payload;
      localStorage.setItem('fcm_id', action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(verifyCode.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyCode.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        if (action.payload.fcm_id) {
          state.fcm_id = action.payload.fcm_id;
          localStorage.setItem('fcm_id', action.payload.fcm_id);
        }
      })
      .addCase(verifyCode.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'فشل التحقق من الكود';
      })
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'فشل تحديث الملف الشخصي';
      });
  },
});

export const { logout, setFcmId } = authSlice.actions;
export const authReducer = authSlice.reducer;
