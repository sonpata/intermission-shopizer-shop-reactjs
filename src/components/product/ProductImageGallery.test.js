import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ProductImageGallery from "./ProductImageGallery";

// react-id-swiper 4 is replaced in a later task; here it only needs to render its slides.
vi.mock("react-id-swiper", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>
}));
vi.mock("swiper/swiper.scss", () => ({}));

const product = {
  images: [
    { imageUrl: "/a.png" },
    { imageUrl: "/b.png" }
  ]
};

describe("ProductImageGallery lightbox", () => {
  it("opens the lightbox on the clicked image and closes it again", async () => {
    const { container } = render(<ProductImageGallery product={product} />);
    expect(document.querySelector(".yarl__root")).toBeNull();

    const expandButtons = container.querySelectorAll(".react_lightgallery_item button");
    expect(expandButtons).toHaveLength(2);
    fireEvent.click(expandButtons[1]);

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(document.querySelector(".yarl__root")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await vi.waitFor(() => expect(document.querySelector(".yarl__root")).toBeNull());
  });
});
