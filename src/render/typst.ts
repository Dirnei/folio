/**
 * Browser-side Typst: compiler + renderer, loaded lazily on first use.
 *
 * Everything (WASM modules, fonts, template) is served from this site. typst.ts would
 * otherwise fetch fonts from a CDN, so default font assets are explicitly disabled
 * (`assets: false`) and only the bundled Open Sans files are loaded.
 */
import type { TypstCompiler, TypstRenderer } from '@myriaddreamin/typst.ts';
import compilerWasmUrl from '@myriaddreamin/typst-ts-web-compiler/pkg/typst_ts_web_compiler_bg.wasm?url';
import rendererWasmUrl from '@myriaddreamin/typst-ts-renderer/pkg/typst_ts_renderer_bg.wasm?url';
import type { AppDocument } from '../lib/schema';
import type { Probe } from './marks';
import { buildRenderInput, MAIN_PATH } from './view';

const templateSources = import.meta.glob('/templates/**/*.typ', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
// SVG assets of all templates (shared icons and any a template brings in its folder).
const iconSources = import.meta.glob('/templates/**/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export const FONT_FILES = [
  'OpenSans-Regular.ttf',
  'OpenSans-Italic.ttf',
  'OpenSans-SemiBold.ttf',
  'OpenSans-SemiBoldItalic.ttf',
  'OpenSans-Bold.ttf',
  'OpenSans-BoldItalic.ttf',
  'OpenSans-Light.ttf',
];

export class RenderError extends Error {}

let compilerPromise: Promise<TypstCompiler> | undefined;
let rendererPromise: Promise<TypstRenderer> | undefined;

function siteUrl(path: string) {
  return import.meta.env.BASE_URL.replace(/\/?$/, '/') + path;
}

async function loadFontBytes(): Promise<Uint8Array[]> {
  return Promise.all(
    FONT_FILES.map(async (f) => {
      const res = await fetch(siteUrl(`fonts/${f}`));
      if (!res.ok) throw new RenderError(`Schrift ${f} konnte nicht geladen werden.`);
      return new Uint8Array(await res.arrayBuffer());
    }),
  );
}

export function getCompiler(): Promise<TypstCompiler> {
  compilerPromise ??= (async () => {
    const [{ createTypstCompiler, loadFonts }, fonts] = await Promise.all([import('@myriaddreamin/typst.ts'), loadFontBytes()]);
    const compiler = createTypstCompiler();
    await compiler.init({
      getModule: () => compilerWasmUrl,
      beforeBuild: [loadFonts(fonts, { assets: false })],
    });
    return compiler;
  })();
  compilerPromise.catch(() => (compilerPromise = undefined));
  return compilerPromise;
}

export function getRenderer(): Promise<TypstRenderer> {
  rendererPromise ??= (async () => {
    const { createTypstRenderer } = await import('@myriaddreamin/typst.ts');
    const renderer = createTypstRenderer();
    await renderer.init({ getModule: () => rendererWasmUrl, beforeBuild: [] });
    return renderer;
  })();
  rendererPromise.catch(() => (rendererPromise = undefined));
  return rendererPromise;
}

// typst.ts compiles one document at a time; serialise calls.
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.catch(() => undefined);
  return next;
}

function formatDiagnostics(diags: unknown[] | undefined): string {
  if (!diags?.length) return 'Unbekannter Fehler';
  return diags
    .map((d) => (typeof d === 'string' ? d : `${(d as { path?: string }).path ?? ''}: ${(d as { message?: string }).message ?? JSON.stringify(d)}`))
    .slice(0, 3)
    .join('\n');
}

function prepare(compiler: TypstCompiler, input: Awaited<ReturnType<typeof buildRenderInput>>) {
  compiler.resetShadow();
  for (const [path, src] of Object.entries(templateSources)) compiler.addSource(path, src);
  for (const [path, src] of Object.entries(iconSources)) compiler.mapShadow(path, new TextEncoder().encode(src));
  for (const [path, bytes] of input.files) compiler.mapShadow(path, bytes);
}

/** Compiles to PDF bytes (generated pages only, attachments are merged separately). */
export async function compilePdf(doc: AppDocument): Promise<Uint8Array> {
  const [compiler, input] = await Promise.all([getCompiler(), buildRenderInput(doc)]);
  return serial(async () => {
    prepare(compiler, input);
    const res = await compiler.compile({ mainFilePath: MAIN_PATH, root: '/', format: 1, diagnostics: 'full' });
    if (!res.result) throw new RenderError(formatDiagnostics(res.diagnostics));
    return res.result;
  });
}

export interface PreviewRender {
  /** All pages as one SVG string (pages stacked vertically). */
  svg: string;
  /** The template's position markers (see `probe` in templates/shared/lib.typ). */
  probes: Probe[];
}

/** Compiles once and returns the rendered pages plus the position markers. */
export async function renderPreview(doc: AppDocument): Promise<PreviewRender> {
  const [compiler, input, renderer] = await Promise.all([getCompiler(), buildRenderInput(doc), getRenderer()]);
  const { artifact, probes } = await serial(async () => {
    prepare(compiler, input);
    return compiler.runWithWorld({ mainFilePath: MAIN_PATH, root: '/' }, async (world) => {
      const res = await world.compile({ diagnostics: 'full' });
      if (res.hasError) throw new RenderError(formatDiagnostics(res.diagnostics));
      const vector = await world.vector({ diagnostics: 'full' });
      if (!vector.result) throw new RenderError(formatDiagnostics(vector.diagnostics));
      const probes = (await world.query({ selector: '<probe>', field: 'value' })) as Probe[];
      return { artifact: vector.result, probes };
    });
  });
  const svg = await renderer.renderSvg({
    format: 'vector',
    artifactContent: artifact,
    data_selection: { body: true, defs: true, css: true, js: false },
  });
  return { svg, probes };
}
