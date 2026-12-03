import { z } from 'zod';
import {
  SCHEMA_VERSION,
  jsonDocumentSchema,
  type AppDocument,
  type JsonDocument,
  type StoredFile,
  type StoredImage,
} from './schema';
import { blobToDataUrl, dataUrlToBlob, fileNamePart } from './files';

export class ImportError extends Error {}

const fileToJson = async (f: StoredFile | StoredImage) => ({ name: f.name, data: await blobToDataUrl(f.blob, f.type) });

function jsonToFile<T extends string>(f: { name: string; data: string }) {
  const { type, blob } = dataUrlToBlob(f.data);
  return { name: f.name, type: type as T, blob };
}

/** In-memory document -> exportable JSON object (files embedded as data URLs). */
export async function toJsonDocument(doc: AppDocument): Promise<JsonDocument> {
  return {
    ...structuredCloneWithoutFiles(doc),
    person: {
      ...doc.person,
      photo: doc.person.photo ? await fileToJson(doc.person.photo) : null,
      signature: doc.person.signature ? await fileToJson(doc.person.signature) : null,
    },
    attachments: await Promise.all(doc.attachments.map(fileToJson)),
  } as JsonDocument;
}

/** Deep copy of the plain-data parts (Blobs are replaced afterwards). */
function structuredCloneWithoutFiles(doc: AppDocument) {
  const { person, attachments, ...rest } = doc;
  return JSON.parse(JSON.stringify(rest)) as Omit<AppDocument, 'person' | 'attachments'>;
}

export function fromJsonDocument(json: JsonDocument): AppDocument {
  return {
    ...json,
    person: {
      ...json.person,
      photo: json.person.photo ? jsonToFile<StoredImage['type']>(json.person.photo) : null,
      signature: json.person.signature ? jsonToFile<StoredImage['type']>(json.person.signature) : null,
    },
    attachments: json.attachments.map((a) => jsonToFile<StoredFile['type']>(a)),
  };
}

export async function exportJsonText(doc: AppDocument): Promise<string> {
  return JSON.stringify(await toJsonDocument(doc), null, 2);
}

export function exportFileName(doc: AppDocument, ext: 'json' | 'pdf'): string {
  return `Bewerbung_${fileNamePart(doc.person.name)}.${ext}`;
}

function describePath(path: PropertyKey[]): string {
  return path.map((p) => (typeof p === 'number' ? `[${p + 1}]` : `.${String(p)}`)).join('').replace(/^\./, '');
}

/** Parses an exported file. Throws ImportError with a German message. */
export function parseJsonText(text: string): AppDocument {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new ImportError('Die Datei kann nicht gelesen werden: Sie ist keine gültige JSON-Datei.');
  }
  if (typeof raw !== 'object' || raw === null || !('schemaVersion' in raw)) {
    throw new ImportError('Die Datei kann nicht gelesen werden: Es ist keine exportierte Bewerbungs-Datei.');
  }
  const version = (raw as { schemaVersion: unknown }).schemaVersion;
  if (version !== SCHEMA_VERSION) {
    throw new ImportError(
      `Die Datei kann nicht gelesen werden: Unbekannte Version "${String(version)}" (unterstützt: ${SCHEMA_VERSION}).`,
    );
  }
  const result = jsonDocumentSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues.slice(0, 3).map((i: z.core.$ZodIssue) => `${describePath(i.path)}: ${i.message}`);
    throw new ImportError(`Die Datei kann nicht gelesen werden: Ungültiger Inhalt (${issues.join('; ')}).`);
  }
  return fromJsonDocument(result.data);
}
