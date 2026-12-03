import { z } from 'zod';
import { DEFAULT_TEMPLATE, TEMPLATE_IDS } from './templates';

/** Current version of the exported data file. */
export const SCHEMA_VERSION = 1;

export const ICONS = ['briefcase', 'graduation', 'notes', 'language', 'star', 'heart', 'code', 'chart'] as const;
export type IconName = (typeof ICONS)[number];

/** Folder name of a PDF template in templates/ (see ./templates.ts). */
export type DesignName = string;

/** Skill bars have this many steps. */
export const SKILL_LEVELS = 5;

export const IMAGE_TYPES = ['image/jpeg', 'image/png'] as const;
export const ATTACHMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'] as const;

/**
 * The document structure, generic over how files are represented:
 * in memory as Blobs (`StoredFile`), in the exported JSON as data URLs (`JsonFile`).
 */
function documentSchema<F extends z.ZodTypeAny, I extends z.ZodTypeAny>(file: F, image: I) {
  const pair = z.object({ label: z.string(), value: z.string() });

  const timelineEntry = z.object({
    date: z.string(),
    place: z.string(),
    organization: z.string(),
    role: z.string().default(''),
    bullets: z.array(z.string()).default([]),
  });

  const timelineSection = z.object({
    kind: z.literal('timeline'),
    title: z.string(),
    icon: z.enum(ICONS),
    entries: z.array(timelineEntry),
  });

  const keyvalueSection = z.object({
    kind: z.literal('keyvalue'),
    title: z.string(),
    icon: z.enum(ICONS),
    rows: z.array(pair),
  });

  const skill = z.object({ label: z.string(), level: z.number().int().min(1).max(SKILL_LEVELS) });

  const skillsSection = z.object({
    kind: z.literal('skills'),
    title: z.string(),
    icon: z.enum(ICONS),
    groups: z.array(z.object({ title: z.string(), skills: z.array(skill) })),
  });

  return z.object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    design: z
      .string()
      .refine((d) => TEMPLATE_IDS.includes(d), { error: (issue) => `Unbekannte Vorlage „${String(issue.input)}“` })
      .default(DEFAULT_TEMPLATE),
    person: z.object({
      name: z.string(),
      street: z.string(),
      zipCity: z.string(),
      phone: z.string(),
      email: z.string(),
      photo: image.nullable(),
      signature: image.nullable(),
    }),
    position: z.string(),
    place: z.string(),
    date: z.string(),
    cover: z.object({
      enabled: z.boolean(),
      attachmentsList: z.array(z.string()),
    }),
    letter: z.object({
      recipient: z.array(z.string()),
      subject: z.string(),
      salutation: z.string(),
      paragraphs: z.array(z.string()),
      closing: z.string(),
    }),
    cv: z.object({
      sidebar: z.array(pair),
      profile: z.string(),
      sections: z.array(z.discriminatedUnion('kind', [timelineSection, keyvalueSection, skillsSection])),
    }),
    attachments: z.array(file),
  });
}

// ---- In-memory representation (Blobs) ----

export const storedFileSchema = z.object({
  name: z.string(),
  type: z.enum(ATTACHMENT_TYPES),
  blob: z.instanceof(Blob),
});
export const storedImageSchema = storedFileSchema.extend({ type: z.enum(IMAGE_TYPES) });

export const appDocumentSchema = documentSchema(storedFileSchema, storedImageSchema);

export type StoredFile = z.infer<typeof storedFileSchema>;
export type StoredImage = z.infer<typeof storedImageSchema>;
export type AppDocument = z.infer<typeof appDocumentSchema>;
export type CvSection = AppDocument['cv']['sections'][number];
export type TimelineSection = Extract<CvSection, { kind: 'timeline' }>;
export type KeyValueSection = Extract<CvSection, { kind: 'keyvalue' }>;
export type SkillsSection = Extract<CvSection, { kind: 'skills' }>;
export type TimelineEntry = TimelineSection['entries'][number];

// ---- Exported JSON representation (data URLs) ----

const dataUrl = (types: readonly string[]) =>
  z
    .string()
    .regex(/^data:[\w.+-]+\/[\w.+-]+;base64,[A-Za-z0-9+/=]*$/, 'Ungültige eingebettete Datei')
    .refine((s) => types.includes(s.slice(5, s.indexOf(';'))), 'Nicht unterstützter Dateityp');

export const jsonFileSchema = z.object({ name: z.string(), data: dataUrl(ATTACHMENT_TYPES) });
export const jsonImageSchema = z.object({ name: z.string(), data: dataUrl(IMAGE_TYPES) });

export const jsonDocumentSchema = documentSchema(jsonFileSchema, jsonImageSchema);
export type JsonDocument = z.infer<typeof jsonDocumentSchema>;

/** A completely empty document ("Neu"). */
export function emptyDocument(): AppDocument {
  return {
    schemaVersion: SCHEMA_VERSION,
    design: DEFAULT_TEMPLATE,
    person: { name: '', street: '', zipCity: '', phone: '', email: '', photo: null, signature: null },
    position: '',
    place: '',
    date: '',
    cover: { enabled: true, attachmentsList: [] },
    letter: { recipient: [], subject: '', salutation: '', paragraphs: [], closing: 'Mit freundlichen Grüßen' },
    cv: { sidebar: [], profile: '', sections: [] },
    attachments: [],
  };
}
