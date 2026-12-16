import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import store from "./store";
import App from "./App";
import "./assets/scss/style.scss";
import * as serviceWorker from "./serviceWorker";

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

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister();
