import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  city: localStorage.getItem("city") || "",
  country: localStorage.getItem("country") || "",
  latitude: localStorage.getItem("latitude") || "",
  longitude: localStorage.getItem("longitude") || "",
};

const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setLocationData: (state, action) => {
      const { city, country, latitude, longitude } = action.payload;

      if (city !== undefined) {
        state.city = city;
        localStorage.setItem("city", city);
      }

      if (country !== undefined) {
        state.country = country;
        localStorage.setItem("country", country);
      }

      if (latitude !== undefined) {
        state.latitude = latitude;
        localStorage.setItem("latitude", latitude);
      }

      if (longitude !== undefined) {
        state.longitude = longitude;
        localStorage.setItem("longitude", longitude);
      }
    }
  },
});

const locationReducer = locationSlice.reducer;
export const { setLocationData } = locationSlice.actions;
export { locationReducer };
