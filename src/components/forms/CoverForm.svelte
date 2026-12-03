<script lang="ts">
  import DetailHeader from '../DetailHeader.svelte';
  import Field from '../Field.svelte';
  import TextListField from '../TextListField.svelte';
  import { getEditor } from '../../lib/editor.svelte';
  const ed = getEditor();
  const doc = $derived(ed.doc!);
</script>

<DetailHeader title="Deckblatt" />
<label class="check"><input type="checkbox" bind:checked={doc.cover.enabled} /> Deckblatt erzeugen</label>
<Field label="Stelle / Titel" multiline bind:value={doc.position}
  hint="Erscheint auf dem Deckblatt und als Betreff des Anschreibens. Ein Zeilenumbruch bricht die Zeile auf dem Deckblatt um." />
<TextListField label="Anlagen-Liste auf dem Deckblatt" by="line" bind:items={doc.cover.attachmentsList} hint="Eine Anlage pro Zeile." />
