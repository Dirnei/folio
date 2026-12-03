<script lang="ts">
  import DetailHeader from '../DetailHeader.svelte';
  import PairsEditor from '../PairsEditor.svelte';
  import { getEditor } from '../../lib/editor.svelte';
  const ed = getEditor();
  const doc = $derived(ed.doc!);
</script>

<DetailHeader title="Persönliche Daten" crumbs={[['Lebenslauf', { kind: 'cv' }]]} />
<p class="lead">Steht oben in der grauen Seitenleiste des Lebenslaufs, z. B. Geburtsdatum, Adresse, Telefon.</p>
<PairsEditor bind:rows={doc.cv.sidebar} labelHeading="Bezeichnung" valueHeading="Wert" what="Angabe" />
