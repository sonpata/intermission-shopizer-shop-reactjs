import { load } from "redux-localstorage-simple";
import { changeLanguage } from "redux-multilanguage";
import rootReducer from "./reducers/rootReducer";
import { makeStore, createAppStore } from "./store";
import { GET_CART } from "./actions/cartActions";

const KEY = "redux_localstorage_simple";

describe("store", () => {
  beforeEach(() => localStorage.clear());

  it("has the same top-level keys as rootReducer", () => {
    const expected = Object.keys(rootReducer(undefined, { type: "@@init" })).sort();
    expect(Object.keys(makeStore().getState()).sort()).toEqual(expected);
  });

  it("dispatches thunks", async () => {
    const store = makeStore();
    const thunk = vi.fn(async (dispatch, getState) => {
      dispatch({ type: GET_CART, payload: { quantity: 2, products: [] } });
      return getState().cartData.cartCount;
    });
    await expect(store.dispatch(thunk)).resolves.toBe(2);
    expect(store.getState().cartData.cartCount).toBe(2);
  });

  it("does not persist without the persist option", () => {
    makeStore().dispatch({ type: GET_CART, payload: { quantity: 1, products: [] } });
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("persists the whole state and restores it through load()", () => {
    const store = createAppStore();
    store.dispatch({ type: GET_CART, payload: { quantity: 3, products: [{ id: 7 }] } });
    store.dispatch(changeLanguage("fr"));
    // redux-localstorage-simple saves synchronously (debounce defaults to 0)
    const saved = JSON.parse(localStorage.getItem(KEY));
    expect(saved.cartData.cartCount).toBe(3);
    expect(saved.multilanguage.currentLanguageCode).toBe("fr");

    const restored = makeStore(load());
    expect(restored.getState().cartData.cartCount).toBe(3);
    expect(restored.getState().cartData.cartItems.products).toEqual([{ id: 7 }]);
    expect(restored.getState().multilanguage.currentLanguageCode).toBe("fr");
  });
});
