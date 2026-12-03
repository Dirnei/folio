<script lang="ts">
  import DetailHeader from '../DetailHeader.svelte';
  import Field from '../Field.svelte';
  import ImageField from '../ImageField.svelte';
  import { getEditor } from '../../lib/editor.svelte';
  const ed = getEditor();
  const doc = $derived(ed.doc!);
</script>

<DetailHeader title="Person" />
<p class="lead">Name und Kontaktdaten erscheinen auf dem Deckblatt, im Anschreiben und im Lebenslauf.</p>
<Field label="Name" bind:value={doc.person.name} />
<div class="two">
  <Field label="Straße und Hausnummer" bind:value={doc.person.street} />
  <Field label="PLZ und Ort" bind:value={doc.person.zipCity} />
</div>
<div class="two">
  <Field label="Telefon" bind:value={doc.person.phone} />
  <Field label="E-Mail" type="email" bind:value={doc.person.email} />
</div>
<h3>Ort und Datum</h3>
<p class="lead">Stehen über der Unterschrift im Anschreiben und am Ende des Lebenslaufs.</p>
<div class="two">
  <Field label="Ort (für Datum)" bind:value={doc.place} />
  <Field label="Datum" bind:value={doc.date} placeholder="TT.MM.JJJJ" />
</div>
<h3>Bilder</h3>
<div class="two">
  <ImageField label="Foto" bind:image={doc.person.photo} onerror={(m) => ed.error(m)} />
  <ImageField label="Unterschrift" bind:image={doc.person.signature} onerror={(m) => ed.error(m)} />
</div>
