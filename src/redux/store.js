import { configureStore } from "@reduxjs/toolkit";
import { save, load } from "redux-localstorage-simple";
import rootReducer from "./reducers/rootReducer";

const store = configureStore({
  reducer: rootReducer,
  preloadedState: load(),
  // redux-thunk and the Redux DevTools integration are included by default
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(save()),
});

export default store;
