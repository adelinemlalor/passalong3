import { expect, it } from "vitest";
import { Blob as NodeBlob } from "node:buffer";
import { browserPhoto, isHeicPhoto } from "@/lib/passalong/photo-format";

it("detects HEIC bytes even when the upload is mislabeled JPEG", async () => {
  // jsdom's Blob lacks arrayBuffer; Node supplies the browser-compatible implementation.
  const blob = new NodeBlob([new Uint8Array([0, 0, 0, 24]), "ftypheic"], { type: "image/jpeg" }) as unknown as Blob;
  expect(await isHeicPhoto(blob)).toBe(true);
});
it("leaves JPEG and PNG photos unchanged", async () => {
  for (const bytes of [[255, 216, 255, 224], [137, 80, 78, 71, 13, 10, 26, 10]]) {
    const blob = new NodeBlob([new Uint8Array(bytes)]) as unknown as Blob;
    expect(await isHeicPhoto(blob)).toBe(false);
    expect(await browserPhoto(blob)).toBe(blob);
  }
});