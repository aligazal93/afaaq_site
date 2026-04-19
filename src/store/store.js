import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '../slices/Auth';
import { categoriesReducer } from '../slices/Categories';
import { locationReducer } from '../slices/Location';
import { settingsReducer } from '../slices/Settings';

import { AppLanguageReducer } from '../slices/AppLanguage';
import { favoriteReducer } from '../slices/Favorite';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    categories: categoriesReducer,
    location: locationReducer,
    settings: settingsReducer,
    AppLanguage: AppLanguageReducer,
    favorite: favoriteReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }),
});
