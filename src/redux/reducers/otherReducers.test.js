import productReducer from "./productReducer";
import loaderReducer from "./loaderReducer";
import contentReducer from "./contentReducer";
import {
  FETCH_PRODUCTS_SUCCESS,
  SET_PRODUCT_ID,
  SET_CATEGORY_ID
} from "../actions/productActions";
import { SET_LOADER } from "../actions/loaderActions";
import { SET_CONTENT_ID } from "../actions/contentAction";

describe("productReducer", () => {
  const initial = { products: [], productid: "", categoryid: "" };
  it("returns the initial state", () => {
    expect(productReducer(undefined, { type: "@@INIT" })).toEqual(initial);
  });
  it.each([
    [FETCH_PRODUCTS_SUCCESS, "products", [{ id: 1 }]],
    [SET_PRODUCT_ID, "productid", 5],
    [SET_CATEGORY_ID, "categoryid", 9]
  ])("%s sets %s", (type, key, payload) => {
    expect(productReducer(initial, { type, payload })).toEqual({ ...initial, [key]: payload });
  });
  it("ignores unknown actions", () => {
    expect(productReducer(initial, { type: "UNKNOWN" })).toBe(initial);
  });
});

describe("loaderReducer", () => {
  it("returns the initial state", () => {
    expect(loaderReducer(undefined, { type: "@@INIT" })).toEqual({ isLoading: false });
  });
  it("SET_LOADER toggles isLoading", () => {
    expect(loaderReducer({ isLoading: false }, { type: SET_LOADER, payload: true })).toEqual({
      isLoading: true
    });
  });
});

describe("contentReducer", () => {
  it("returns the initial state", () => {
    expect(contentReducer(undefined, { type: "@@INIT" })).toEqual({ contentId: "" });
  });
  it("SET_CONTENT_ID stores the content id", () => {
    expect(contentReducer({ contentId: "" }, { type: SET_CONTENT_ID, payload: "about" })).toEqual({
      contentId: "about"
    });
  });
});
