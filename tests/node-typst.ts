// Node-side Typst compile (same typst.ts version as the browser) for template checks.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { NodeCompiler } from '@myriaddreamin/typst-ts-node-compiler';
import type { AppDocument } from '../src/lib/schema';
import { buildRenderInput, MAIN_PATH } from '../src/render/view';

const ROOT = resolve(import.meta.dirname, '..');
const FONT_DIR = join(ROOT, 'public', 'fonts');

let compiler: NodeCompiler | undefined;
function getCompiler() {
  compiler ??= NodeCompiler.create({
    workspace: ROOT,
    fontArgs: [{ fontBlobs: readdirSync(FONT_DIR).filter((f) => f.endsWith('.ttf')).map((f) => readFileSync(join(FONT_DIR, f))) }],
  });
  return compiler;
}

export async function compileNode(doc: AppDocument) {
  const c = getCompiler();
  c.resetShadow();
  const { files } = await buildRenderInput(doc);
  for (const [path, bytes] of files) c.mapShadow(join(ROOT, path), Buffer.from(bytes));
  const res = c.compile({ mainFilePath: join(ROOT, MAIN_PATH) });
  const diag = res.takeDiagnostics();
  const doc2 = res.result;
  if (!doc2) {
    const msgs = diag ? c.fetchDiagnostics(diag) : [];
    throw new Error('Typst compile failed:\n' + JSON.stringify(msgs, null, 2));
  }
  const warnings = diag ? c.fetchDiagnostics(diag) : [];
  return { pages: doc2.numOfPages, pdf: new Uint8Array(c.pdf(doc2)), warnings };
}

export interface Probe {
  kind: 'doc-start' | 'page-number' | 'entry' | 'target' | 'frame';
  page: number;
  [k: string]: unknown;
}

/** Compiles and returns the template's test probes (see `probe` in templates/shared/lib.typ). */
export async function compileWithProbes(doc: AppDocument) {
  const result = await compileNode(doc);
  const c = getCompiler();
  const probes = c.query(c.compile({ mainFilePath: join(ROOT, MAIN_PATH) }).result!, { selector: '<probe>', field: 'value' }) as Probe[];
  return { ...result, probes };
}
