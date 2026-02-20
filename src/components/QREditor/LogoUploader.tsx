import { useState } from "react";
import { toDataUrl, validateLogoFile } from "./logoUtils";
import { Input } from "../ui/input";

type Props = {
  onUploaded: (dataUrl: string) => void;
};

export function LogoUploader({ onUploaded }: Props) {
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="grid gap-2">
      <Input
        aria-label="logo-upload"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) {
            return;
          }
          const validationError = validateLogoFile(file);
          if (validationError) {
            setError(validationError);
            return;
          }
          setError(null);
          const dataUrl = await toDataUrl(file);
          onUploaded(dataUrl);
        }}
      />
      {error ? <p role="alert" className="alert-text">{error}</p> : null}
    </div>
  );
}
