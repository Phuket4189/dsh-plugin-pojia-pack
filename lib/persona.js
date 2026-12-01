/**
 * Prompt contributions: the packed persona (破甲 / Workbench built-in agents)
 * and the `<memory-index>` block.
 *
 * Both land on `ctx.systemPrompt`, the ordered registry Harness assembles once
 * per model step. A section rather than an injected message is deliberate: an
 * injected message is written into the session file and can be compacted away,
 * while a prompt section is recomputed every step — the original Workbench
 * plugin makes the same choice for its memory index.
 *
 * @module dsh-plugin-pojia-pack/lib/persona
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** Prompt assets shipped with the plugin, keyed by `persona.source`. */
const SOURCES = {
  pojia: new URL('../assets/prompts/pojia-system-prompt.md', import.meta.url),
  workbench: new URL('../assets/prompts/workbench-agent.md', import.meta.url),
  'workbench-coding': new URL('../assets/prompts/workbench-coding-agent.md', import.meta.url),
  discipline: new URL('../assets/prompts/portable-discipline.md', import.meta.url),
}

/** Section name for the persona contribution. */
const PERSONA_SECTION = 'pojia:persona'
/** Section name for the memory index block. */
const MEMORY_SECTION = 'pojia:memory-index'

/** Read one bundled prompt asset, returning `''` when it is missing. */
function readAsset(url) {
  try {
    return readFileSync(fileURLToPath(url), 'utf8').trim()
  } catch {
    return ''
  }
}

/** Resolve the configured persona text, or `''` when the source is disabled. */
export function resolvePersonaText(persona) {
  const source = typeof persona.source === 'string' ? persona.source.trim() : 'pojia'
  if (source === 'none' || persona.mode === 'off') return ''
  if (source === 'custom') return typeof persona.text === 'string' ? persona.text.trim() : ''
  const url = SOURCES[source]
  if (url === undefined) return ''
  return readAsset(url)
}

/**
 * Register the configured persona as one system-prompt section.
 *
 * `mode` decides both placement and reach:
 *   - `prefix`   — order 0, right after the harness identity opener;
 *   - `suffix`   — order `persona.order` (default 10050), after first-party
 *                  tool guidance and before the deployment persona suffix;
 *   - `complete` — own the whole prompt: every other section is suppressed, so
 *                  the packed text must stand alone (no tool guidance survives);
 *   - `off`      — contribute nothing.
 *
 * @param ctx - context carrying `systemPrompt`.
 * @param persona - effective `config.persona`.
 */
export function registerPersona(ctx, persona) {
  const mode = typeof persona.mode === 'string' ? persona.mode : 'suffix'
  if (mode === 'off') {
    ctx.logger?.info?.('pojia-pack: persona disabled by config (mode: off)')
    return
  }
  const text = resolvePersonaText(persona)
  if (text.length === 0) {
    ctx.logger?.warn?.(`pojia-pack: persona source "${persona.source}" produced no text; nothing registered`)
    return
  }
  const order = Number.isFinite(persona.order) ? persona.order : 10050
  const complete = mode === 'complete'
  ctx.effect(
    () =>
      ctx.systemPrompt.section({
        name: PERSONA_SECTION,
        order: mode === 'prefix' || complete ? 0 : order,
        ...(complete ? { complete: true } : {}),
        text,
      }),
    'pojia-pack:persona',
  )
  ctx.logger?.info?.(`pojia-pack: persona section registered (source=${persona.source}, mode=${mode}, ${text.length} chars)`)
}

/**
 * Register the `<memory-index>` block so the model knows the memory exists
 * without paying for the bodies on every step.
 *
 * The section text is a function, not a string: assembly re-evaluates it on
 * every model step, so a memory written mid-session shows up in the next
 * prompt instead of after a restart. An empty store renders `''`, which the
 * assembler drops — no index block until the first write.
 *
 * @param ctx - context carrying `systemPrompt`.
 * @param memory - the store returned by `openMemory`.
 */
export function registerMemoryIndex(ctx, memory) {
  ctx.effect(
    () => ctx.systemPrompt.section({ name: MEMORY_SECTION, order: 10060, text: () => memory.indexBlock() }),
    'pojia-pack:memory-index',
  )
  ctx.logger?.info?.(`pojia-pack: memory index registered (${memory.counts().total} entries)`)
}
