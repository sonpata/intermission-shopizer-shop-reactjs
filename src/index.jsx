import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import store from "./store";
import App from "./App";
import "./assets/scss/style.scss";

// Pages render their own <title>/<meta name="description"> (hoisted into
// <head> by React 19). Drop the static fallbacks from index.html so they
// don't shadow the per-page values.
document
  .querySelectorAll('head > title, head > meta[name="description"]')
  .forEach((element) => element.remove());

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>
);

// The app no longer ships a service worker; remove one left by an older build.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.ready
    .then((registration) => registration.unregister())
    .catch(() => {});
}
