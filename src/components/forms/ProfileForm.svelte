<script lang="ts">
  import DetailHeader from '../DetailHeader.svelte';
  import Field from '../Field.svelte';
  import { getEditor } from '../../lib/editor.svelte';
  const ed = getEditor();
  const doc = $derived(ed.doc!);
</script>

<DetailHeader title="Profil" crumbs={[['Lebenslauf', { kind: 'cv' }]]} />
<p class="lead">Ein paar Sätze über Sie, unter den persönlichen Daten in der Seitenleiste.</p>
<Field label="Profil" multiline bind:value={doc.cv.profile} hint="Eine Leerzeile beginnt einen neuen Absatz." />
