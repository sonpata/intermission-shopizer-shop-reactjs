import React, { useState } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, NavLink } from "react-router-dom";
import {
  BreadcrumbsProvider,
  BreadcrumbsItem,
  Breadcrumbs
} from "./Breadcrumbs";

const Page = ({ showCart }) => (
  <>
    <BreadcrumbsItem to="/">Home</BreadcrumbsItem>
    {showCart && <BreadcrumbsItem to="/cart">Cart</BreadcrumbsItem>}
  </>
);

const renderTree = showCart =>
  render(
    <MemoryRouter>
      <BreadcrumbsProvider>
        <Page showCart={showCart} />
        <Breadcrumbs separator={<span>/</span>} item={NavLink} finalItem="span" />
      </BreadcrumbsProvider>
    </MemoryRouter>
  );

describe("Breadcrumbs", () => {
  it("renders registered items in mount order with the final one as plain text", () => {
    const { container } = renderTree(true);
    expect(container.textContent).toBe("Home/Cart");
    const link = screen.getByText("Home");
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/");
    expect(screen.getByText("Cart").tagName).toBe("SPAN");
  });

  it("removes an item when it unmounts", () => {
    const { container, rerender } = renderTree(true);
    expect(container.textContent).toBe("Home/Cart");
    rerender(
      <MemoryRouter>
        <BreadcrumbsProvider>
          <Page showCart={false} />
          <Breadcrumbs separator={<span>/</span>} item={NavLink} finalItem="span" />
        </BreadcrumbsProvider>
      </MemoryRouter>
    );
    expect(container.textContent).toBe("Home");
    expect(screen.queryByText("Cart")).not.toBeInTheDocument();
  });
});
