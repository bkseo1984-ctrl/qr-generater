import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import EditorPage from "./EditorPage";

describe("EditorPage", () => {
  it("disables download when wifi tab has no ssid", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EditorPage />
      </MemoryRouter>,
    );
    await user.click(screen.getByTestId("qr-tab-wifi"));
    expect(screen.getByRole("button", { name: /다운로드|Download/ })).toBeDisabled();
  });

  it("shows live preview for valid url input", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EditorPage />
      </MemoryRouter>,
    );
    await user.type(screen.getByRole("textbox"), "https://example.com");
    await waitFor(() => {
      expect(screen.getByTestId("qr-preview")).toBeInTheDocument();
    });
  });
});
