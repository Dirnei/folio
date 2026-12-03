/** Base64 helpers that work in browsers and Node without Buffer. */

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function blobToDataUrl(blob: Blob, type: string): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return `data:${type};base64,${bytesToBase64(bytes)}`;
}

export function dataUrlToBlob(dataUrl: string): { type: string; blob: Blob } {
  const comma = dataUrl.indexOf(',');
  const type = dataUrl.slice(5, dataUrl.indexOf(';'));
  return { type, blob: new Blob([base64ToBytes(dataUrl.slice(comma + 1))], { type }) };
}

/** Builds a filesystem-safe name part, e.g. "Max Mustermann" -> "Max_Mustermann". */
export function fileNamePart(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_');
  return cleaned || 'Unbenannt';
}
