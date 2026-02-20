import type { QrType } from "../../features/qr/qrTypes";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";

type Props = {
  value: QrType;
  onChange: (value: QrType) => void;
  labels: Record<QrType, string>;
};

export function QrTypeTabs({ value, onChange, labels }: Props) {
  const items: QrType[] = ["url", "text", "wifi"];

  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as QrType)}>
      <TabsList className="h-auto w-full justify-start gap-1 bg-muted/60 p-1">
        {items.map((item) => (
          <TabsTrigger
            key={item}
            value={item}
            aria-pressed={value === item}
            data-testid={`qr-tab-${item}`}
            className="rounded-md px-4 py-2"
          >
            {labels[item]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
