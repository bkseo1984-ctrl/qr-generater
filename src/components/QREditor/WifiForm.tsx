import type { WifiAuthType } from "../../features/qr/qrTypes";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

type Props = {
  ssid: string;
  auth: WifiAuthType;
  password: string;
  hidden: boolean;
  onChange: (value: { ssid?: string; auth?: WifiAuthType; password?: string; hidden?: boolean }) => void;
};

export function WifiForm({ ssid, auth, password, hidden, onChange }: Props) {
  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        <Label>SSID</Label>
        <Input value={ssid} onChange={(event) => onChange({ ssid: event.target.value })} />
      </div>
      <div className="grid gap-2">
        <Label>Security</Label>
        <Select value={auth} onValueChange={(value) => onChange({ auth: value as WifiAuthType })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="WPA">WPA/WPA2/WPA3</SelectItem>
            <SelectItem value="WEP">WEP</SelectItem>
            <SelectItem value="nopass">None</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label>Password</Label>
        <Input value={password} onChange={(event) => onChange({ password: event.target.value })} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={hidden} onCheckedChange={(value) => onChange({ hidden: Boolean(value) })} />
        Hidden SSID
      </label>
    </div>
  );
}
