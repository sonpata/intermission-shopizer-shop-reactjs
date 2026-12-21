import Cookies from "universal-cookie";
import cartReducer from "./cartReducer";
import {
  GET_SHOPIZER_CART_ID,
  GET_CART,
  DECREASE_QUANTITY,
  DELETE_FROM_CART,
  DELETE_ALL_FROM_CART
} from "../actions/cartActions";

const initial = { cartItems: {}, cartID: "", cartCount: 0, orderID: "" };

describe("cartReducer", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns the initial state", () => {
    expect(cartReducer(undefined, { type: "@@INIT" })).toEqual(initial);
  });

  it("ignores unknown actions", () => {
    const state = { ...initial, cartID: "x" };
    expect(cartReducer(state, { type: "UNKNOWN" })).toBe(state);
  });

  it("GET_SHOPIZER_CART_ID stores the cart id", () => {
    expect(
      cartReducer(initial, { type: GET_SHOPIZER_CART_ID, payload: "abc" })
    ).toEqual({ ...initial, cartID: "abc" });
  });

  it("GET_CART stores a copy of the cart and uses payload.quantity as cartCount", () => {
    const payload = { code: "abc", quantity: 3, products: [{ id: 1 }] };
    const next = cartReducer(initial, { type: GET_CART, payload });
    expect(next.cartItems).toEqual(payload);
    expect(next.cartItems).not.toBe(payload);
    expect(next.cartCount).toBe(3);
  });

  it("DECREASE_QUANTITY is currently a no-op that returns undefined (logic is commented out)", () => {
    // Documents today's behaviour: the branch has no return statement, so the
    // reducer falls through to `return state`.
    const state = { ...initial, cartCount: 2 };
    expect(cartReducer(state, { type: DECREASE_QUANTITY, payload: { id: 1 } })).toBe(state);
  });

  describe("DELETE_FROM_CART", () => {
    it("removes the product and updates cartCount when products remain", () => {
      const state = {
        ...initial,
        cartID: "abc",
        cartItems: { products: [{ id: 1 }, { id: 2 }] }
      };
      const next = cartReducer(state, { type: DELETE_FROM_CART, payload: { id: 1 } });
      expect(next.cartItems.products).toEqual([{ id: 2 }]);
      expect(next.cartCount).toBe(1);
      expect(next.cartID).toBe("abc");
    });

    it("resets cart and clears the stored cart id when the last product is removed", () => {
      localStorage.setItem(GET_SHOPIZER_CART_ID, "abc");
      const state = {
        ...initial,
        cartID: "abc",
        cartCount: 1,
        cartItems: { products: [{ id: 1 }] }
      };
      const next = cartReducer(state, { type: DELETE_FROM_CART, payload: { id: 1 } });
      expect(next.cartItems).toEqual({});
      expect(next.cartID).toBe("");
      expect(next.cartCount).toBe(0);
      expect(localStorage.getItem(GET_SHOPIZER_CART_ID)).toBeNull();
    });

    it("does not mutate the previous state's products array", () => {
      const products = [{ id: 1 }, { id: 2 }];
      const state = { ...initial, cartItems: { products } };
      const next = cartReducer(state, { type: DELETE_FROM_CART, payload: { id: 1 } });
      expect(products).toEqual([{ id: 1 }, { id: 2 }]);
      expect(next.cartItems.products).toEqual([{ id: 2 }]);
    });

    it("removes the LAST product when the id is not found (findIndex -1 -> splice(-1, 1))", () => {
      const state = { ...initial, cartItems: { products: [{ id: 1 }, { id: 2 }] } };
      const next = cartReducer(state, { type: DELETE_FROM_CART, payload: { id: 99 } });
      expect(next.cartItems.products).toEqual([{ id: 1 }]);
    });
  });

  it("DELETE_ALL_FROM_CART empties the cart and records the order id", () => {
    const state = { ...initial, cartID: "abc", cartCount: 4, cartItems: { products: [{ id: 1 }] } };
    const next = cartReducer(state, { type: DELETE_ALL_FROM_CART, payload: "order-7" });
    expect(next).toEqual({ cartItems: {}, cartCount: 0, cartID: "", orderID: "order-7" });
  });

  it("DELETE_ALL_FROM_CART removes the cart cookie (set with path=/) from a deeper route and clears GET_SHOPIZER_CART_ID", () => {
    // Regression for SR-09: cookies.remove() without {path:'/'} did not delete it on /my-account,
    // and the localStorage cart id was never cleared (the cookie name was used as the key).
    document.cookie = "DEFAULT_shopizer_cart=abc; path=/";
    localStorage.setItem(GET_SHOPIZER_CART_ID, "abc");
    window.history.pushState({}, "", "/my-account");
    try {
      cartReducer(initial, { type: DELETE_ALL_FROM_CART });
      expect(document.cookie).not.toContain("DEFAULT_shopizer_cart");
      expect(localStorage.getItem(GET_SHOPIZER_CART_ID)).toBeNull();
    } finally {
      window.history.pushState({}, "", "/");
    }
  });

  it("DELETE_FROM_CART of the last product removes the cart cookie from a deeper route", () => {
    document.cookie = "DEFAULT_shopizer_cart=abc; path=/";
    localStorage.setItem(GET_SHOPIZER_CART_ID, "abc");
    window.history.pushState({}, "", "/cart");
    try {
      const state = { ...initial, cartItems: { products: [{ id: 1 }] } };
      cartReducer(state, { type: DELETE_FROM_CART, payload: { id: 1 } });
      expect(document.cookie).not.toContain("DEFAULT_shopizer_cart");
      expect(localStorage.getItem(GET_SHOPIZER_CART_ID)).toBeNull();
    } finally {
      window.history.pushState({}, "", "/");
    }
  });

  it("setShopizerCartID writes a cookie that can be read back under the same name", async () => {
    const { setShopizerCartID } = await import("../actions/cartActions");
    await setShopizerCartID("xyz")(() => {});
    expect(new Cookies().get("DEFAULT_shopizer_cart")).toBe("xyz");
    expect(localStorage.getItem(GET_SHOPIZER_CART_ID)).toBe("xyz");
    new Cookies().remove("DEFAULT_shopizer_cart", { path: "/" });
  });
});
