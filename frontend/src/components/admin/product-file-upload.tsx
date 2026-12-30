import { useState } from "react";
import { api } from "@/lib/api/client";

export function ProductFileUpload({ onUploaded }: { onUploaded: (key: string, size: number) => void }) {
  const [status, setStatus] = useState("");
  const upload = async (file: File) => {
    setStatus("Uploading… keep this window open.");
    try {
      const { key, url } = await api.post<{ key: string; url: string }>("/api/products/upload-url", {
        fileName: file.name,
        size: file.size,
      });
      const res = await fetch(url, { method: "PUT", body: file });
      if (!res.ok) throw new Error(`Upload failed (${res.status})`);
      onUploaded(key, file.size);
      setStatus(`Uploaded ${file.name}. Save the product to keep it.`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    }
  };
  return (
    <label className="flex flex-col gap-1 type-body-small text-text-primary">
      Product file (up to 2 GB)
      <input type="file" className="focus-ring" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      {status ? <span role="status" className="type-caption text-text-secondary">{status}</span> : null}
    </label>
  );
}
