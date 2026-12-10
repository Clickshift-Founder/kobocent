// Files sent to the API as base64 inside JSON (2026-12-10): Send abroad documents and Kobo Pal support screenshots.
// Photos are shrunk on the phone first (≤ 2000 px JPEG), because the web proxy caps a request at 4.5 MB and phone photos
// are often 4–8 MB. A PDF is sent as it is and must already be small enough.

const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

export interface PreparedFile { base64: string; contentType: string; filename: string; size: number }

export async function prepareFile(file: File, { maxBytes, allowPdf = true, maxSide = 2000 }: { maxBytes: number; allowPdf?: boolean; maxSide?: number }): Promise<PreparedFile> {
  let blob: Blob = file, type = file.type, name = file.name || 'file';
  const isImage = /^image\//.test(type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(name);
  if (type === 'application/pdf') {
    if (!allowPdf) throw new Error('Send a screenshot or photo');
  } else if (!isImage) {
    throw new Error(allowPdf ? 'Use a PDF or a photo (JPEG or PNG)' : 'Send a screenshot or photo');
  }
  if (isImage && (file.size > maxBytes / 2 || !ACCEPTED.includes(type))) {
    let bmp: ImageBitmap;
    try { bmp = await createImageBitmap(file); } catch { throw new Error('We could not read that photo. Take a screenshot of it and send that instead.'); }
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * scale); cv.height = Math.round(bmp.height * scale);
    cv.getContext('2d')!.drawImage(bmp, 0, 0, cv.width, cv.height);
    blob = await new Promise<Blob>((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('We could not read that photo'))), 'image/jpeg', 0.82));
    type = 'image/jpeg'; name = name.replace(/\.[^.]+$/, '') + '.jpg';
  }
  const mb = Math.round(maxBytes / (1024 * 1024));
  if (blob.size > maxBytes) throw new Error(`That file is larger than ${mb} MB. Use a smaller file, or send a screenshot instead.`);
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...Array.from(buf.subarray(i, i + 0x8000)));
  return { base64: btoa(bin), contentType: type, filename: name.slice(0, 80), size: blob.size };
}
