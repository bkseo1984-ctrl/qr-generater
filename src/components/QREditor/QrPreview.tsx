import { useEffect, useRef } from "react";
import { Card, CardContent } from "../ui/card";
import { createQrInstance } from "../../features/qr/qrRender";
import type { QrRenderOptions } from "../../features/qr/qrTypes";

type Props = {
  payload: string;
  options: QrRenderOptions;
};

/**
 * Tech Spec: qr-code-styling으로 캔버스 기반 미리보기 렌더링.
 */
export function QrPreview({ payload, options }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<ReturnType<typeof createQrInstance> | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!payload.trim()) {
      if (instanceRef.current) {
        container.innerHTML = "";
        instanceRef.current = null;
      }
      return;
    }

    const qr = createQrInstance(payload, options);
    instanceRef.current = qr;
    container.innerHTML = "";
    qr.append(container);

    return () => {
      container.innerHTML = "";
      instanceRef.current = null;
    };
  }, [payload, options.bgColor, options.fgColor, options.logoDataUrl ?? "", options.logoScale]);

  if (!payload.trim()) {
    return (
      <Card className="min-h-[360px] border-dashed bg-muted/20">
        <CardContent className="grid h-full min-h-[360px] place-items-center text-sm text-muted-foreground">
          미리보기를 생성하려면 입력하세요.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-[420px]" data-testid="qr-preview">
      <CardContent className="flex aspect-square items-center justify-center p-4">
        <div ref={containerRef} className="max-h-full w-full max-w-full [&_canvas]:max-h-full [&_canvas]:w-auto [&_canvas]:max-w-full" />
      </CardContent>
    </Card>
  );
}
