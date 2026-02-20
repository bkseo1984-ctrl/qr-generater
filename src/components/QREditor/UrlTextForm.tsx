import { Input } from "../ui/input";
import { Label } from "../ui/label";

type Props = {
  value: string;
  label: string;
  onChange: (value: string) => void;
};

export function UrlTextForm({ value, label, onChange }: Props) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <Input value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
