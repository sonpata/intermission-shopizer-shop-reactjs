import React from "react";
import { Provider } from "react-redux";
import { render, waitFor } from "@testing-library/react";
import WebService from "./webService";
import { sanitizeHtml, safeHtml } from "./sanitize";
import { makeStore } from "../redux/store";
import HeaderTop from "../components/header/HeaderTop";

vi.mock("./webService", () => ({ __esModule: true, default: { get: vi.fn() } }));

describe("sanitizeHtml", () => {
  it("strips script tags, event handlers and javascript: URLs but keeps benign markup", () => {
    const out = sanitizeHtml(
      '<p>ok<img src=x onerror=alert(1)><script>alert(2)</script><a href="javascript:alert(3)">l</a></p>'
    );
    expect(out).toContain("<p>ok");
    expect(out).toContain('<img src="x">');
    expect(out).not.toContain("onerror");
    expect(out).not.toContain("<script");
    expect(out).not.toContain("javascript:");
  });

  it("strips iframe and svg payloads", () => {
    const out = sanitizeHtml('<iframe src="//evil"></iframe><svg onload="alert(1)"><circle/></svg><b>x</b>');
    expect(out).not.toMatch(/iframe|svg|onload/i);
    expect(out).toContain("<b>x</b>");
  });

  it("returns formatting markup unchanged", () => {
    const html = '<b>bold</b> <a href="/x">x</a>';
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("returns an empty string for undefined, null, non-strings and ''", () => {
    expect(sanitizeHtml(undefined)).toBe("");
    expect(sanitizeHtml(null)).toBe("");
    expect(sanitizeHtml({})).toBe("");
    expect(sanitizeHtml("")).toBe("");
  });

  it("safeHtml wraps the sanitised string for dangerouslySetInnerHTML", () => {
    expect(safeHtml('<i onclick="x()">a</i>')).toEqual({ __html: "<i>a</i>" });
  });
});

describe("HeaderTop renders CMS HTML sanitised", () => {
  beforeEach(() => {
    delete window.__xss;
  });

  it("does not put script or event handlers from the header message into the DOM", async () => {
    WebService.get.mockResolvedValue({
      description: {
        description:
          '<b>Sale!</b><img src=x onerror="window.__xss=1"><script>window.__xss=2</script>]]>'
      }
    });
    const { container } = render(
      <Provider store={makeStore()}>
        <HeaderTop />
      </Provider>
    );
    await waitFor(() => expect(container.querySelector(".header-offer b")).not.toBeNull());
    expect(container.querySelector(".header-offer b").textContent).toBe("Sale!");
    expect(container.querySelector("[onerror]")).toBeNull();
    expect(container.querySelector("script")).toBeNull();
    expect(container.innerHTML).not.toContain("onerror");
    expect(window.__xss).toBeUndefined();
  });
});
