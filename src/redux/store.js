import { configureStore } from "@reduxjs/toolkit";
import { save, load } from "redux-localstorage-simple";
import rootReducer from "./reducers/rootReducer";

/**
 * Store factory. Without persistence (tests) pass only preloadedState; with
 * { persist: true } the whole state is saved to localStorage under the
 * redux-localstorage-simple default key "redux_localstorage_simple".
 * RTK's default middleware already includes redux-thunk plus the dev-only
 * immutability and serializability checks, and configureStore enables Redux DevTools.
 */
export const makeStore = (preloadedState, { persist = false } = {}) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: getDefaultMiddleware => {
      const middleware = getDefaultMiddleware();
      return persist ? middleware.concat(save()) : middleware;
    }
  });

export const createAppStore = () => makeStore(load(), { persist: true });

export default createAppStore;
