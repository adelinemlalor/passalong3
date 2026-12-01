import { useRef, useState } from 'react';
import { Camera, ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { browserPhoto } from '@/lib/passalong/photo-format';
import { ItemPhoto } from './item-photo';

const MAX_SIDE = 1600;

/** Decodes any photo the browser can open and re-encodes it as a JPEG, so what you preview is exactly what gets uploaded. */
async function toJpeg(file: File): Promise<string> {
  const url = URL.createObjectURL(await browserPhoto(file));
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no canvas');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function PhotoPicker({ image, onChange }: { image: string; onChange: (image: string) => void }) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function selectPhoto(file?: File) {
    if (!file) return;
    setError('');
    if (file.type && !file.type.startsWith('image/')) {
      setError('Please choose a photo.');
      return;
    }
    setReading(true);
    try {
      onChange(await toJpeg(file));
    } catch {
      setError("That photo couldn't be opened here. Try a JPG or PNG, or take a new photo.");
    } finally {
      setReading(false);
    }
  }

  return <div className="space-y-3">
    <input ref={cameraRef} aria-label="Camera photo" type="file" accept="image/*" capture="environment" className="hidden" onChange={e => { void selectPhoto(e.target.files?.[0]); e.target.value = ''; }} />
    <input ref={uploadRef} aria-label="Upload photo file" type="file" accept="image/*" className="hidden" onChange={e => { void selectPhoto(e.target.files?.[0]); e.target.value = ''; }} />
    <div
      className={`photo-upload ${dragging ? 'photo-dragging' : ''}`}
      aria-busy={reading}
      onClick={() => uploadRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); void selectPhoto(e.dataTransfer.files?.[0]); }}
    >
      {image ? <ItemPhoto src={image} alt="Photo preview" /> : <><Camera size={38} /><strong>{reading ? 'Opening your photo…' : 'Add a photo'}</strong><span>Snap it now, pick one from your photos, or drop one here</span></>}
    </div>
    <div className="photo-actions grid grid-cols-2 gap-3">
      <Button type="button" disabled={reading} onClick={() => cameraRef.current?.click()}><Camera size={18} />Take a photo</Button>
      <Button type="button" disabled={reading} variant="outline" onClick={() => uploadRef.current?.click()}><ImagePlus size={18} />{image ? 'Replace photo' : 'Upload photo'}</Button>
    </div>
    {error && <p role="alert" className="text-sm text-primary">{error}</p>}
  </div>;
}
