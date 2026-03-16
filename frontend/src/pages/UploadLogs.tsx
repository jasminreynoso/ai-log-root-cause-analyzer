import { useState } from "react";
import UploadPanel from "../components/UploadPanel";
import { uploadLogs } from "../services/api";

export default function UploadLogs() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  const handleUpload = async (file: File) => {
    setLoading(true);
    setError(undefined);
    setMessage(undefined);
    const result = await uploadLogs(file);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setMessage(`Ingested ${result.data.ingested} log entries.`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-display tracking-tight text-white">Upload logs</h2>
        <p className="text-sm text-slate-400">
          Drop your raw logs to trigger clustering and root cause analysis.
        </p>
      </div>
      <UploadPanel onUpload={handleUpload} loading={loading} message={message} error={error} />
    </div>
  );
}
