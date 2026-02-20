import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QrTypeTabs } from "./QrTypeTabs";

describe("QrTypeTabs", () => {
  it("changes tab value", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <QrTypeTabs
        value="url"
        onChange={onChange}
        labels={{ url: "URL", text: "Text", wifi: "WiFi" }}
      />,
    );
    await user.click(screen.getByTestId("qr-tab-wifi"));
    expect(onChange).toHaveBeenCalledWith("wifi");
  });
});
