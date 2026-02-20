import { useTranslation } from "react-i18next";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

export type DownloadScale = 1 | 2;

type Props = {
  disabled: boolean;
  scale: DownloadScale;
  onScaleChange: (scale: DownloadScale) => void;
  onDownload: (scale: DownloadScale) => Promise<void>;
};

/**
 * Tech Spec: (초안) 1x/2x 스케일 선택 제공.
 */
export function QrDownloadButton({
  disabled,
  scale,
  onScaleChange,
  onDownload,
}: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-2">
        <Label htmlFor="download-scale" className="text-sm whitespace-nowrap">
          {t("editor.downloadScale")}
        </Label>
        <Select
          value={String(scale)}
          onValueChange={(v) => onScaleChange(Number(v) as DownloadScale)}
        >
          <SelectTrigger id="download-scale" className="w-[88px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1×</SelectItem>
            <SelectItem value="2">2×</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button
        variant="outline"
        type="button"
        disabled={disabled}
        onClick={() => void onDownload(scale)}
      >
        {t("editor.download")}
      </Button>
    </div>
  );
}
