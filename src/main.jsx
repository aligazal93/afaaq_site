if (typeof global === "undefined") {
  window.global = window;
}
import SecureImage from "./components/features/SecureImage.jsx";
window.SecureImage = SecureImage;
import ReactDOM from "react-dom/client";

import { Provider } from "react-redux";
import { store } from "./store/store.js";
import App from "./App";
import "./index.css";
import { HelmetProvider } from "react-helmet-async";
import AppLayout from "./utils/AppLayout.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <HelmetProvider>
    <Provider store={store}>
      <AppLayout>
        <App />
      </AppLayout>
    </Provider>
  </HelmetProvider>
);
