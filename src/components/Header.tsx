import { useRef } from "react";
import { Download, Upload } from "lucide-react";

type HeaderProps = {
  onImport: (file: File) => void;
  onExport: () => void;
};

export function Header({ onImport, onExport }: HeaderProps) {
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <header>
      <span className="logo">X</span>
      <strong>X-MEN</strong>
      <span className="brand">Reading tracker</span>
      <div className="space" />
      <input
        hidden
        ref={fileInput}
        type="file"
        accept=".json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onImport(file);
          event.target.value = "";
        }}
      />
      <button onClick={() => fileInput.current?.click()}>
        <Upload />
        Import
      </button>
      <button onClick={onExport}>
        <Download />
        Export
      </button>
    </header>
  );
}
