/** Detect the actual file format, even when an older upload was named .jpg. */
export async function isHeicPhoto(blob: Blob): Promise<boolean> {
  const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const text = new TextDecoder().decode(header);
  return text.slice(4, 8) === "ftyp" &&
    ["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1"].includes(text.slice(8, 12));
}

/** Browser-only decoder: never import the HEIC library during SSR. */
export async function browserPhoto(blob: Blob): Promise<Blob> {
  if (!await isHeicPhoto(blob)) return blob;
  const { heicTo } = await import("heic-to/csp");
  return heicTo({ blob, type: "image/jpeg", quality: 0.85 });
}