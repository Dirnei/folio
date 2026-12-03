/**
 * The PDF templates ("Vorlagen"): every folder in templates/ with a template.json.
 * Adding a folder is all it takes for a template to appear in the editor.
 */
const manifests = import.meta.glob('/templates/*/template.json', { import: 'default', eager: true }) as Record<
  string,
  { name?: unknown; description?: unknown }
>;

export interface TemplateInfo {
  /** Folder name; stored in the document as `design`. */
  id: string;
  name: string;
  description: string;
}

export const DEFAULT_TEMPLATE = 'classic';

export const TEMPLATES: TemplateInfo[] = Object.entries(manifests)
  .map(([path, m]) => {
    const id = path.split('/')[2];
    return { id, name: typeof m.name === 'string' && m.name ? m.name : id, description: typeof m.description === 'string' ? m.description : '' };
  })
  // The default first, the others alphabetically.
  .sort((a, b) => Number(b.id === DEFAULT_TEMPLATE) - Number(a.id === DEFAULT_TEMPLATE) || a.name.localeCompare(b.name, 'de'));

export const TEMPLATE_IDS = TEMPLATES.map((t) => t.id);
