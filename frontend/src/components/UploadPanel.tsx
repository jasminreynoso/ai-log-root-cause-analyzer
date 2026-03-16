import { useRef, useState } from "react";
import type { DragEvent } from "react";

const acceptedTypes = [".txt", ".log", ".json"];

type UploadPanelProps = {
  onUpload: (file: File) => void;
  loading: boolean;
  message?: string;
  error?: string;
};

export default function UploadPanel({ onUpload, loading, message, error }: UploadPanelProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }
    setFile(files[0]);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  const handleUpload = () => {
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-ink-800/60 p-5 shadow-card">
      <div
        className={`grid place-items-center rounded-xl border border-white/10 p-6 transition ${
          isDragging ? "bg-slateblue-600/30" : "bg-white/5"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <div className="text-center">
          <div className="text-base font-display tracking-tight text-white">Drag and drop logs</div>
          <div className="mt-2 text-sm text-slate-400">
            Accepts {acceptedTypes.join(", ")} files
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-4 rounded-full border border-cyan-500/50 bg-cyan-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-cyan-100"
          >
            Choose file
          </button>
        </div>
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          accept={acceptedTypes.join(",")}
          onChange={(event) => handleFiles(event.target.files)}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="text-slate-300">
          {file ? <span>Selected: {file.name}</span> : <span>No file selected</span>}
        </div>
        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || loading}
          className="rounded-full bg-slateblue-600 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>

      {(message || error) && (
        <div
          className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
            error
              ? "border-amber-500/40 bg-amber-500/10 text-amber-100"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
          }`}
        >
          {error || message}
        </div>
      )}
    </div>
  );
}
