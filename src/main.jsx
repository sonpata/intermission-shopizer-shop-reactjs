import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import store from "./redux/store";
import App from "./App";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "yet-another-react-lightbox/styles.css";
import "./assets/scss/style.scss";

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>
);

// Earlier releases shipped a service worker; keep removing any that is still registered.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then(all => all.forEach(sw => sw.unregister()));
}
