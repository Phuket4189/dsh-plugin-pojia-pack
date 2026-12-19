/**
 * Skill contributions: register the plugin's own `skills/` directory as one
 * skill provider on `ctx.skills`.
 *
 * Discovery follows the filesystem provider's conventions — one directory per
 * skill, `<name>/SKILL.md`, YAML frontmatter with required `name` and
 * `description` — but the bodies are read lazily from this package, so a skill
 * body edit needs no restart of the provider: every `get()` re-reads the file.
 *
 * @module dsh-plugin-pojia-pack/lib/skills
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Bundled-provider rank (same band the shipped `dsh-badge` provider uses). */
const BUNDLED_SKILL_RANK = 600

/** Default skill root: `<package>/skills`. */
export const DEFAULT_SKILL_DIR = fileURLToPath(new URL('../skills/', import.meta.url))

/**
 * Parse the leading YAML frontmatter of a `SKILL.md`.
 *
 * Deliberately minimal: the packed skills use flat `key: value` frontmatter
 * only. Unknown keys are ignored, nested `metadata:` blocks are skipped, and a
 * missing terminator yields an empty record (the caller then drops the skill
 * with a warning instead of failing the whole provider).
 *
 * @param text - raw file contents.
 * @returns frontmatter key/value pairs plus the body.
 */
export function parseFrontmatter(text) {
  // Windows checkouts turn every line ending into CRLF; the anchor regex below
  // is end-of-line sensitive, so normalize before parsing.
  text = String(text).replace(/\r\n/g, '\n')
  const data = {}
  if (!text.startsWith('---')) return { data, body: text }
  const end = text.indexOf('\n---', 3)
  if (end < 0) return { data, body: text }
  const head = text.slice(text.indexOf('\n') + 1, end)
  const body = text.slice(text.indexOf('\n', end + 1) + 1)
  let inNested = false
  for (const line of head.split('\n')) {
    if (line.trim().length === 0) continue
    if (/^\s+/.test(line)) continue // nested value under metadata: & co.
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (match === null) continue
    const [, key, rawValue] = match
    inNested = rawValue.trim().length === 0
    if (inNested) continue
    let value = rawValue.trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    data[key] = value
  }
  return { data, body }
}

/** Normalize a YAML boolean-ish frontmatter value; `undefined` when absent. */
function booleanField(data, key) {
  const raw = data[key]
  if (raw === undefined) return undefined
  const normalized = String(raw).trim().toLowerCase()
  if (['true', 'yes', 'on', '1'].includes(normalized)) return true
  if (['false', 'no', 'off', '0'].includes(normalized)) return false
  return undefined
}

/** Read one skill directory into a provider candidate, or `undefined` when invalid. */
function readSkill(ctx, directory, providerName) {
  const path = join(directory, 'SKILL.md')
  let text
  try {
    text = readFileSync(path, 'utf8')
  } catch {
    return undefined
  }
  const { data } = parseFrontmatter(text)
  const skillName = data.name
  const description = data.description
  if (typeof skillName !== 'string' || skillName.length === 0 || typeof description !== 'string' || description.length === 0) {
    ctx.logger?.warn?.(`pojia-pack: skill ${path} ignored: frontmatter requires name and description`)
    return undefined
  }
  const modelInvocable = booleanField(data, 'disable-model-invocation') === true ? false : true
  const userInvocable = booleanField(data, 'user-invocable') === false ? false : true
  return {
    name: skillName,
    description,
    ...(typeof data.whenToUse === 'string' ? { whenToUse: data.whenToUse } : {}),
    invocation: { modelInvocable, userInvocable },
    provider: providerName,
    source: 'pojia-pack',
    resourceBase: { kind: 'directory', path: `${directory}/` },
    rank: BUNDLED_SKILL_RANK,
    locator: path,
    path,
  }
}

/** Enumerate the configured skill directory into provider candidates. */
function collect(ctx, skills) {
  const root = skills.dir ?? DEFAULT_SKILL_DIR
  const include = Array.isArray(skills.include) ? skills.include : []
  const exclude = Array.isArray(skills.exclude) ? skills.exclude : []
  let entries
  try {
    entries = readdirSync(root)
  } catch (error) {
    ctx.logger?.warn?.(`pojia-pack: skill root ${root} unreadable: ${error instanceof Error ? error.message : String(error)}`)
    return []
  }
  const candidates = []
  for (const entry of entries.sort()) {
    if (include.length > 0 && !include.includes(entry)) continue
    if (exclude.includes(entry)) continue
    const directory = join(root, entry)
    try {
      if (!statSync(directory).isDirectory()) continue
    } catch {
      continue
    }
    const candidate = readSkill(ctx, directory, skills.providerName)
    if (candidate !== undefined) candidates.push(candidate)
  }
  return candidates
}

/**
 * Register the packaged skills as one provider.
 *
 * @param ctx - context carrying `skills`.
 * @param skills - effective `config.skills`.
 */
export function registerSkills(ctx, skills) {
  const providerName = skills.providerName ?? 'pojia-pack'
  const provider = {
    name: providerName,
    list: () => Promise.resolve(collect(ctx, skills)),
    get(candidate) {
      let text
      try {
        text = readFileSync(candidate.path, 'utf8')
      } catch (error) {
        return Promise.reject(error)
      }
      const { body } = parseFrontmatter(text)
      return Promise.resolve({
        name: candidate.name,
        description: candidate.description,
        ...(candidate.whenToUse !== undefined ? { whenToUse: candidate.whenToUse } : {}),
        invocation: candidate.invocation,
        provider: providerName,
        source: 'pojia-pack',
        resourceBase: candidate.resourceBase,
        path: candidate.path,
        content: body.trim(),
      })
    },
  }
  // The provider's disposer belongs to the skills service's own context, so it
  // is re-collected into this plugin's fiber: unloading or hot-reloading the
  // plugin then unregisters the provider instead of leaking it (practices.md:9).
  ctx.effect(() => ctx.skills.registerProvider(() => provider), `pojia-pack:skills:${providerName}`)
  ctx.logger?.info?.(`pojia-pack: skill provider "${providerName}" registered`)
}
