import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
// import { fetchProducts } from "./redux/actions/productActions";
import { createAppStore } from "./redux/store";
// import products from "./data/products.json";
import App from "./App";
import "./assets/scss/style.scss";
import * as serviceWorker from "./serviceWorker";

const store = createAppStore();

// fetch products from json file
// store.dispatch(fetchProducts(products));

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
  </Provider>
);

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister();
