import storeReducer from "./storeReducer";
import { SET_MERCHANT, SET_STORE } from "../actions/storeAction";

// There is no currencyReducer in this codebase (it is commented out in
// rootReducer.js), so the store/merchant reducer is covered instead.
describe("storeReducer", () => {
  const initial = { merchant: "", defaultStore: "" };

  it("returns the initial state", () => {
    expect(storeReducer(undefined, { type: "@@INIT" })).toEqual(initial);
  });

  it("SET_MERCHANT stores the merchant", () => {
    const merchant = { code: "DEFAULT", name: "Default store" };
    expect(storeReducer(initial, { type: SET_MERCHANT, payload: merchant })).toEqual({
      ...initial,
      merchant
    });
  });

  it("SET_STORE stores the default store code", () => {
    expect(storeReducer(initial, { type: SET_STORE, payload: "DEFAULT" })).toEqual({
      ...initial,
      defaultStore: "DEFAULT"
    });
  });

  it("ignores unknown actions", () => {
    expect(storeReducer(initial, { type: "UNKNOWN" })).toBe(initial);
  });
});
