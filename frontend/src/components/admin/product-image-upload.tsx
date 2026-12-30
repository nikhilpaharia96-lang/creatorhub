import { useState } from "react";
import { api } from "@/lib/api/client";

/** Shrinks to at most 1200px and re-encodes as JPEG, which also drops photo metadata. */
async function toJpegBase64(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82).split(",")[1];
}

export function ProductImageUpload({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [status, setStatus] = useState("");
  const upload = async (file: File) => {
    setStatus("Uploading…");
    try {
      const { url } = await api.post<{ url: string }>("/api/images", { data: await toJpegBase64(file) });
      onUploaded(url);
      setStatus("Image uploaded. Save the product to keep it.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    }
  };
  return (
    <label className="flex flex-col gap-1 type-body-small text-text-primary">
      Product image
      <input type="file" accept="image/*" className="focus-ring" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      {status ? <span role="status" className="type-caption text-text-secondary">{status}</span> : null}
    </label>
  );
}
