<script lang="ts">
  import DetailHeader from '../DetailHeader.svelte';
  import Field from '../Field.svelte';
  import TextListField from '../TextListField.svelte';
  import { getEditor } from '../../lib/editor.svelte';
  const ed = getEditor();
  const doc = $derived(ed.doc!);
</script>

<DetailHeader title="Anschreiben" />
<TextListField label="Empfänger" by="line" bind:items={doc.letter.recipient} hint="Eine Adresszeile pro Zeile." />
<Field label="Betreff" bind:value={doc.letter.subject} placeholder={doc.position.replace(/\n/g, ' ')}
  hint="Leer lassen, um die Stelle / den Titel vom Deckblatt zu verwenden." />
<Field label="Anrede" bind:value={doc.letter.salutation} />
<TextListField label="Text" by="paragraph" bind:items={doc.letter.paragraphs} hint="Eine Leerzeile beginnt einen neuen Absatz." />
<Field label="Grußformel" bind:value={doc.letter.closing} />
