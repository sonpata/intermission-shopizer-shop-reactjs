import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import WebService from "../../util/webService";
import SubscribeEmail from "./SubscribeEmail";

vi.mock("../../util/webService", () => ({ __esModule: true, default: { post: vi.fn() } }));

const strings = {
  Subscribe: "Subscribe",
  "Email address": "Email address",
  Sending: "Sending",
  "Subscribe confirmation": "Thanks, you are subscribed"
};

describe("newsletter SubscribeEmail", () => {
  it("shows the confirmation text (not [object Object]) after a successful subscription", async () => {
    WebService.post.mockResolvedValue({});
    const { container } = render(<SubscribeEmail strings={strings} />);
    fireEvent.change(screen.getByPlaceholderText("Email address"), { target: { value: "a@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" }));
    await waitFor(() => expect(screen.getByText(strings["Subscribe confirmation"])).toBeInTheDocument());
    expect(container.textContent).not.toContain("[object Object]");
  });

  it("shows Error when the request fails", async () => {
    WebService.post.mockRejectedValue(new Error("x"));
    render(<SubscribeEmail strings={strings} />);
    fireEvent.change(screen.getByPlaceholderText("Email address"), { target: { value: "a@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" }));
    await waitFor(() => expect(screen.getByText("Error")).toBeInTheDocument());
  });
});
