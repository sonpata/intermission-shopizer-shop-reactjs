import { configureStore } from "@reduxjs/toolkit";
import { save, load } from "redux-localstorage-simple";
import rootReducer from "../redux/reducers/rootReducer";

// configureStore wires up redux-thunk and the Redux DevTools extension.
// The serializability/immutability dev checks stay off: the existing
// hand-written reducers and actions (toast callbacks, Date values) predate them.
const store = configureStore({
  reducer: rootReducer,
  preloadedState: load(),
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false
    }).concat(save())
});

export default store;
