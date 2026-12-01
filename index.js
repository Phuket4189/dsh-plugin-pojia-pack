/**
 * dsh-plugin-pojia-pack — 「破甲 / Agent Workbench」提示词与工具包，Host 端零依赖实现。
 *
 * 从两个来源搬东西进 DeepSeek Harness：
 *
 *   1. `agent-pojia.zip`（破甲 agent 包）
 *      - `agent.systemPrompt`（7548 字人设）→ system-prompt section
 *      - 60 个技能里本机没有的 16 个增量技能 → `skills/`，走 skills 注册表
 *
 *   2. `Agent Workbench-0.2.46-x64-setup.exe`
 *      - 内置 agent 提示词（工作台助手 / 编码代理）→ assets/prompts
 *      - `get_time` 工具、`memory_write/search/list/forget` 四个长期记忆工具
 *        （Workbench 的 memory 插件，DSH 没有对应物）→ ctx.tools
 *      - 记忆索引块 `<memory-index>` → system-prompt section
 *
 * 所有贡献都可以在 profile 的 cordis.patch.yml 里用同名 config 关掉或改写，
 * 详见 README.md 与 cordis.patch.yml 顶部注释。
 *
 * @module dsh-plugin-pojia-pack
 */

import { registerSkills } from './lib/skills.js'
import { registerPersona, registerMemoryIndex } from './lib/persona.js'
import { openMemory } from './lib/memory.js'
import { registerTools } from './lib/tools.js'

/** Cordis plugin name (also the patch row id). */
export const name = 'pojia-pack'

/**
 * Services this plugin contributes through. All three are core Harness
 * services; a profile that mounts none of them would leave the plugin
 * inactive instead of throwing.
 */
export const inject = ['tools', 'skills', 'systemPrompt']

/** Defaults applied over the row `config` before anything is registered. */
const DEFAULTS = {
  persona: {
    // pojia | workbench | workbench-coding | custom | none
    source: 'pojia',
    // off | prefix | suffix | complete
    mode: 'suffix',
    text: '',
    order: 10050,
  },
  skills: {
    enabled: true,
    include: [],
    exclude: [],
    providerName: 'pojia-pack',
  },
  tools: {
    getTime: true,
    memory: true,
    memoryDir: '~/.dsh/pojia-pack/memory',
    indexInPrompt: true,
  },
}

/** Shallow-merge one nested config branch over its defaults. */
function branch(defaults, value) {
  if (value === undefined || value === null || typeof value !== 'object') return { ...defaults }
  return { ...defaults, ...value }
}

/** Resolve the effective config, tolerating partial rows. */
function resolveConfig(config) {
  const raw = config !== null && typeof config === 'object' ? config : {}
  return {
    persona: branch(DEFAULTS.persona, raw.persona),
    skills: branch(DEFAULTS.skills, raw.skills),
    tools: branch(DEFAULTS.tools, raw.tools),
  }
}

/**
 * Register every contribution this plugin owns.
 *
 * Each registration goes through a Harness registry that ties the returned
 * disposer to this plugin's fiber, so nothing needs manual teardown here.
 *
 * @param ctx - Cordis context carrying `tools`, `skills`, `systemPrompt`.
 * @param config - the patch row's `config` object.
 */
export function apply(ctx, config) {
  const resolved = resolveConfig(config)

  if (resolved.skills.enabled !== false) {
    registerSkills(ctx, resolved.skills)
  } else {
    ctx.logger?.info?.('pojia-pack: skills disabled by config')
  }

  registerPersona(ctx, resolved.persona)

  const memory = resolved.tools.memory === false ? undefined : openMemory(resolved.tools.memoryDir)
  if (memory !== undefined && resolved.tools.indexInPrompt !== false) {
    registerMemoryIndex(ctx, memory)
  }

  registerTools(ctx, { getTime: resolved.tools.getTime, memory })
}
