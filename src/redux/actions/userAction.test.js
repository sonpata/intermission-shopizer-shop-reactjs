import { setUser } from "./userAction";
import { makeStore } from "../store";

describe("setUser", () => {
  beforeEach(() => localStorage.clear());

  it("does not keep the token in the (persisted) Redux state", async () => {
    const store = makeStore(undefined, { persist: true });
    await store.dispatch(setUser({ id: 7, token: "t" }));
    expect(store.getState().userData.userData).toEqual({ id: 7 });
    const persisted = localStorage.getItem("redux_localstorage_simple");
    expect(persisted).toContain('"userData"');
    expect(persisted).not.toContain("token");
  });

  it("still clears the user with an empty string", async () => {
    const store = makeStore(undefined, { persist: true });
    await store.dispatch(setUser({ id: 7, token: "t" }));
    await store.dispatch(setUser(""));
    expect(store.getState().userData.userData).toBe("");
  });
});
