import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import ScrollToTop from "./scroll-top";

const GoButton = () => {
  const navigate = useNavigate();
  return <button onClick={() => navigate("/next")}>go</button>;
};

describe("ScrollToTop", () => {
  let scrollTo;
  beforeEach(() => {
    scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders its children and scrolls to top on mount", () => {
    render(
      <MemoryRouter initialEntries={["/start"]}>
        <ScrollToTop>
          <GoButton />
        </ScrollToTop>
      </MemoryRouter>
    );
    expect(screen.getByText("go")).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("scrolls to top again when the route changes", () => {
    render(
      <MemoryRouter initialEntries={["/start"]}>
        <ScrollToTop>
          <GoButton />
        </ScrollToTop>
      </MemoryRouter>
    );
    scrollTo.mockClear();
    fireEvent.click(screen.getByText("go"));
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
