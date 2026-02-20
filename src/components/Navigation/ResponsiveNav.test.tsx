import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ResponsiveNav } from "./ResponsiveNav";

describe("ResponsiveNav", () => {
  it("renders mobile nav under 768px", () => {
    Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: 500 });
    render(
      <MemoryRouter>
        <ResponsiveNav />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText("mobile-nav")).toBeInTheDocument();
  });

  it("renders desktop nav over 768px", () => {
    Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: 1024 });
    render(
      <MemoryRouter>
        <ResponsiveNav />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText("desktop-nav")).toBeInTheDocument();
  });
});
