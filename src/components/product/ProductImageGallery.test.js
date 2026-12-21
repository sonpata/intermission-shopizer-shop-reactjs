import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ProductImageGallery from "./ProductImageGallery";

// The real swiper/react runs in jsdom; only the stylesheets are stubbed.
vi.mock("swiper/css", () => ({}));
vi.mock("swiper/css/effect-fade", () => ({}));
vi.mock("swiper/css/free-mode", () => ({}));
vi.mock("swiper/css/thumbs", () => ({}));

const product = {
  images: [
    { imageUrl: "/a.png" },
    { imageUrl: "/b.png" }
  ]
};

describe("ProductImageGallery slides", () => {
  it("renders one gallery slide and one thumbnail per product image", () => {
    const { container } = render(<ProductImageGallery product={product} />);
    const slides = container.querySelectorAll(".product-large-image-wrapper .swiper-slide");
    expect(slides).toHaveLength(2);
    expect([...slides].map(s => s.querySelector("img").getAttribute("src"))).toEqual(["/a.png", "/b.png"]);
    expect(container.querySelectorAll(".product-small-image-wrapper .swiper-slide img")).toHaveLength(2);
  });

  it("only renders thumbnail navigation buttons when the strip overflows", () => {
    const many = { images: Array.from({ length: 6 }, (_, i) => ({ imageUrl: "/" + i + ".png" })) };
    const { container, rerender } = render(<ProductImageGallery product={product} />);
    expect(container.querySelector(".swiper-button-next")).toBeNull();
    rerender(<ProductImageGallery product={many} />);
    expect(container.querySelector(".product-small-image-wrapper .swiper-button-next")).not.toBeNull();
    expect(container.querySelector(".product-small-image-wrapper .swiper-button-prev")).not.toBeNull();
    expect(container.querySelectorAll(".product-large-image-wrapper .swiper-slide")).toHaveLength(6);
  });
});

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
