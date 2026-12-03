<script lang="ts">
  import { IMAGE_TYPES, type StoredImage } from '../lib/schema';
  let {
    label,
    image = $bindable(),
    onerror,
  }: { label: string; image: StoredImage | null; onerror: (msg: string) => void } = $props();
  const id = $props.id();
  let url = $state<string | undefined>();

  $effect(() => {
    if (!image) {
      url = undefined;
      return;
    }
    const u = URL.createObjectURL(image.blob);
    url = u;
    return () => URL.revokeObjectURL(u);
  });

  function pick(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) {
      onerror(`„${file.name}“ wird nicht unterstützt. Bitte ein JPEG- oder PNG-Bild wählen.`);
      return;
    }
    image = { name: file.name, type: file.type as StoredImage['type'], blob: file };
  }
</script>

<div class="image-field">
  <span class="label">{label}</span>
  <div class="image-row">
    {#if url}
      <img src={url} alt={label} />
    {:else}
      <div class="placeholder">kein Bild</div>
    {/if}
    <div class="image-actions">
      <label class="button" for={id}>{image ? 'Ersetzen' : 'Hochladen'}</label>
      <input {id} type="file" accept="image/jpeg,image/png" class="visually-hidden" onchange={pick} data-testid="upload-{label}" />
      {#if image}
        <button type="button" class="danger" onclick={() => (image = null)}>Entfernen</button>
      {/if}
    </div>
  </div>
</div>
