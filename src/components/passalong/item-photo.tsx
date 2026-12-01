import { useEffect, useState } from "react";
import { browserPhoto } from "@/lib/passalong/photo-format";

// Bounded, in-memory only; URLs retain the original member-authorized signature.
const decoded = new Map<string, Promise<Blob>>();
function loadPhoto(src: string): Promise<Blob> {
  const cached = decoded.get(src);
  if (cached) return cached;
  const pending = fetch(src).then(async response => {
    if (!response.ok) throw new Error("Photo unavailable");
    return browserPhoto(await response.blob());
  });
  decoded.set(src, pending);
  if (decoded.size > 8) {
    const oldest = decoded.keys().next().value;
    if (oldest) decoded.delete(oldest);
  }
  void pending.catch(() => decoded.delete(src));
  return pending;
}

/** Preserve native image loading, with a fallback for older HEIC item uploads. */
export function ItemPhoto({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState("");
  const [converted, setConverted] = useState<{ source: string; url: string } | null>(null);
  useEffect(() => {
    if (!src || failedSrc !== src) return;
    let active = true;
    let objectUrl = "";
    void loadPhoto(src).then(blob => {
      if (!active) return;
      objectUrl = URL.createObjectURL(blob);
      setConverted({ source: src, url: objectUrl });
    }).catch(() => {});
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [src, failedSrc]);
  const displaySrc = converted?.source === src ? converted.url : src;
  return <img src={displaySrc} alt={alt} className={className} onError={() => setFailedSrc(src)} />;
}