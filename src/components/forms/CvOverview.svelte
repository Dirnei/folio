<script lang="ts">
  import DetailHeader from '../DetailHeader.svelte';
  import { count, getEditor, sectionSummary } from '../../lib/editor.svelte';
  import { ICON_SVG } from '../../lib/icons';
  const ed = getEditor();
  const doc = $derived(ed.doc!);
</script>

<DetailHeader title="Lebenslauf" />
<p class="lead">Persönliche Daten und Profil stehen am Anfang, Name und Foto im Kopf.
  Die Abschnitte folgen in dieser Reihenfolge; ziehen Sie sie in der Gliederung an eine andere Stelle.</p>

<ul class="summary-list">
  <li><button type="button" onclick={() => ed.select({ kind: 'sidebar' })}><span class="s-title">Persönliche Daten</span><span class="s-meta">{count(doc.cv.sidebar.length, 'Angabe', 'Angaben')}</span></button></li>
  <li><button type="button" onclick={() => ed.select({ kind: 'profile' })}><span class="s-title">Profil</span><span class="s-meta">{doc.cv.profile.trim() ? 'ausgefüllt' : 'leer'}</span></button></li>
  {#each doc.cv.sections as section, s (s)}
    <li>
      <button type="button" onclick={() => ed.select({ kind: 'section', s })}>
        <span class="tile small" aria-hidden="true">{@html ICON_SVG[section.icon]}</span>
        <span class="s-title">{section.title || 'Ohne Überschrift'}</span>
        <span class="s-meta">{sectionSummary(section)}</span>
      </button>
    </li>
  {/each}
</ul>

<h3>Abschnitt hinzufügen</h3>
<div class="choice">
  <button type="button" onclick={() => ed.addSection('timeline')}>
    <strong>+ Abschnitt mit Einträgen</strong>
    <span>Zeitraum, Ort, Einrichtung und Stichpunkte – z. B. Berufserfahrung, Ausbildung.</span>
  </button>
  <button type="button" onclick={() => ed.addSection('keyvalue')}>
    <strong>+ Abschnitt mit Zeilen</strong>
    <span>Bezeichnung und Inhalt – z. B. Sprachen, EDV-Kenntnisse, Hobbys.</span>
  </button>
  <button type="button" onclick={() => ed.addSection('skills')}>
    <strong>+ Abschnitt mit Kenntnisbalken</strong>
    <span>Kenntnisse in Gruppen, jede mit einer Stufe von 1 bis 5 – z. B. Software, Sprachen, Soft Skills.</span>
  </button>
</div>
