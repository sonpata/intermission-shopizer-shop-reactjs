import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import StarRatings from "./StarRatings";

describe("StarRatings", () => {
  it("renders the requested number of stars with a title", () => {
    const { container } = render(<StarRatings rating={3} numberOfStars={5} />);
    expect(container.querySelectorAll(".star-container")).toHaveLength(5);
    expect(screen.getByTitle("3 Stars")).toBeInTheDocument();
  });

  it("fills a fractional star with the gradient and calls changeRating", () => {
    const change = vi.fn();
    const { container } = render(<StarRatings rating={2.5} changeRating={change} name="r" />);
    const paths = container.querySelectorAll("path.star");
    expect(paths[2].getAttribute("style")).toMatch(/url\(/);
    fireEvent.click(container.querySelectorAll(".star-container")[3]);
    expect(change).toHaveBeenCalledWith(4, "r");
  });
});
