import "@testing-library/jest-dom";
import { vi } from "vitest";
import "./src/features/i18n/i18n";

// qr-code-styling: jsdom에 canvas 미지원하므로 기본 mock (개별 테스트에서 재정의 가능)
vi.mock("qr-code-styling", () => ({
  default: class MockQRCodeStyling {
    append = vi.fn();
    getRawData = vi.fn().mockResolvedValue(new Blob(["mock"], { type: "image/png" }));
    download = vi.fn().mockResolvedValue(undefined);
    update = vi.fn();
  },
}));

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!("ResizeObserver" in globalThis)) {
  // Radix UI primitives require ResizeObserver in jsdom tests.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).ResizeObserver = ResizeObserverMock;
}
