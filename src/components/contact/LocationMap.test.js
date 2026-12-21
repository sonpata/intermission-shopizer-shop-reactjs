import React from "react";
import { render } from "@testing-library/react";
import LocationMap from "./LocationMap";

const merchant = { address: { address: "1 Main St", city: "Montreal" } };

describe("LocationMap", () => {
  afterEach(() => {
    window._env_.APP_MAP_API_KEY = "";
  });

  it("renders nothing and loads no Maps script when no API key is configured", () => {
    window._env_.APP_MAP_API_KEY = "";
    const { container } = render(<LocationMap merchant={merchant} />);
    expect(container).toBeEmptyDOMElement();
    expect(document.querySelector('script[src*="maps.googleapis.com"]')).toBeNull();
  });
});
