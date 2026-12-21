import userReducer from "./userReducer";
import {
  SET_USER,
  SET_COUNTRY,
  SET_SHIPPING_COUNTRY,
  SET_STATE,
  SET_SHIP_STATE,
  GET_CURRENT_ADDRESS
} from "../actions/userAction";

const initial = {
  userData: "",
  country: [],
  shipCountry: [],
  state: [],
  shipState: [],
  currentAddress: []
};

describe("userReducer", () => {
  it("returns the initial state", () => {
    expect(userReducer(undefined, { type: "@@INIT" })).toEqual(initial);
  });

  it("ignores unknown actions", () => {
    expect(userReducer(initial, { type: "UNKNOWN" })).toBe(initial);
  });

  it.each([
    [SET_USER, "userData", { id: 1, emailAddress: "a@b.c" }],
    [SET_COUNTRY, "country", [{ code: "US" }]],
    [SET_SHIPPING_COUNTRY, "shipCountry", [{ code: "CA" }]],
    [SET_STATE, "state", [{ code: "NY" }]],
    [SET_SHIP_STATE, "shipState", [{ code: "ON" }]],
    [GET_CURRENT_ADDRESS, "currentAddress", { city: "Paris" }]
  ])("%s sets %s without touching other keys", (type, key, payload) => {
    const next = userReducer(initial, { type, payload });
    expect(next).toEqual({ ...initial, [key]: payload });
    expect(next).not.toBe(initial);
  });
});
