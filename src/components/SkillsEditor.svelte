<script lang="ts">
  // Skill groups ("Software", "Sprachen" …), each a list of skills with a level of 1–5.
  import { tick } from 'svelte';
  import Field from './Field.svelte';
  import { moveTo } from '../lib/selection';
  import { SKILL_LEVELS, type SkillsSection } from '../lib/schema';
  let { groups = $bindable() }: { groups: SkillsSection['groups'] } = $props();
  const LEVELS = Array.from({ length: SKILL_LEVELS }, (_, i) => i + 1);
  const LEVEL_NAMES = ['Grundkenntnisse', 'Erweiterte Grundkenntnisse', 'Gut', 'Sehr gut', 'Experte'];
  let root: HTMLElement;

  async function setLevel(skill: { level: number }, level: number, focusId?: string) {
    skill.level = Math.min(SKILL_LEVELS, Math.max(1, level));
    if (!focusId) return;
    await tick();
    root.querySelector<HTMLElement>(`[data-level="${focusId}:${skill.level}"]`)?.focus();
  }

  function levelKey(e: KeyboardEvent, skill: { level: number }, id: string) {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (step === undefined && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const level = e.key === 'Home' ? 1 : e.key === 'End' ? SKILL_LEVELS : skill.level + step!;
    void setLevel(skill, level, id);
  }

  async function addSkill(g: number) {
    groups[g].skills.push({ label: '', level: 3 });
    await tick();
    root.querySelector<HTMLInputElement>(`[data-skill="${g}:${groups[g].skills.length - 1}"]`)?.focus();
  }

  async function addGroup() {
    groups.push({ title: '', skills: [{ label: '', level: 3 }] });
    await tick();
    root.querySelector<HTMLInputElement>(`[data-group="${groups.length - 1}"] input`)?.focus();
  }
</script>

<div class="skills" bind:this={root}>
  {#each groups as group, g (g)}
    <fieldset class="skill-group" data-group={g}>
      <legend class="visually-hidden">Gruppe {g + 1}</legend>
      <div class="skill-group-head">
        <Field label="Gruppe {g + 1}" bind:value={group.title} placeholder="z. B. Software, Sprachen" />
        <div class="row-actions">
          <button type="button" class="icon quiet" aria-label="Gruppe {g + 1} nach oben" title="Nach oben" disabled={g === 0} onclick={() => moveTo(groups, g, g - 1)}>↑</button>
          <button type="button" class="icon quiet" aria-label="Gruppe {g + 1} nach unten" title="Nach unten" disabled={g === groups.length - 1} onclick={() => moveTo(groups, g, g + 1)}>↓</button>
          <button type="button" class="icon quiet danger" aria-label="Gruppe {g + 1} entfernen" title="Gruppe entfernen" onclick={() => groups.splice(g, 1)}>✕</button>
        </div>
      </div>
      {#each group.skills as skill, k (k)}
        {@const id = `${g}-${k}`}
        <div class="skill">
          <input aria-label="Kenntnis {k + 1} in Gruppe {g + 1}" data-skill="{g}:{k}" bind:value={skill.label} placeholder="Kenntnis" />
          <div class="level" role="radiogroup" aria-label="Stufe für {skill.label || `Kenntnis ${k + 1}`}">
            {#each LEVELS as n}
              <button type="button" role="radio" class="seg" class:on={n <= skill.level} aria-checked={n === skill.level}
                aria-label="{n} von {SKILL_LEVELS}: {LEVEL_NAMES[n - 1]}" title={LEVEL_NAMES[n - 1]}
                tabindex={n === skill.level ? 0 : -1} data-level="{id}:{n}"
                onclick={() => setLevel(skill, n)} onkeydown={(e) => levelKey(e, skill, id)}></button>
            {/each}
          </div>
          <div class="row-actions">
            <button type="button" class="icon quiet" aria-label="Kenntnis nach oben" title="Nach oben" disabled={k === 0} onclick={() => moveTo(group.skills, k, k - 1)}>↑</button>
            <button type="button" class="icon quiet" aria-label="Kenntnis nach unten" title="Nach unten" disabled={k === group.skills.length - 1} onclick={() => moveTo(group.skills, k, k + 1)}>↓</button>
            <button type="button" class="icon quiet danger" aria-label="Kenntnis entfernen" title="Entfernen" onclick={() => group.skills.splice(k, 1)}>✕</button>
          </div>
        </div>
      {/each}
      <button type="button" class="add" onclick={() => addSkill(g)}>+ Kenntnis</button>
    </fieldset>
  {/each}
  <button type="button" class="add" onclick={addGroup}>+ Gruppe</button>
  <small>Stufe anklicken oder mit den Pfeiltasten ändern. Gruppen ohne Namen erscheinen ohne Überschrift.</small>
</div>
