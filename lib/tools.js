/**
 * Tool contributions: `get_time` and the four long-term-memory tools, ported
 * from Agent Workbench's runtime (`backend/src/tools.ts` and the `memory`
 * plugin) onto Harness's `ctx.tools` registry.
 *
 * Definitions are authored as raw registry definitions rather than through
 * `defineTool()` on purpose: this package then has zero `@deepseek-ai` imports,
 * which is the same lowest-risk shape the profile's other local plugin uses.
 * The registry contract is `{ name, description, parameters, output: { schema,
 * render }, execute }`; argument validation happens in the registry, and
 * `render` turns the returned value into model-facing content.
 *
 * @module dsh-plugin-pojia-pack/lib/tools
 */

import { CATEGORIES, CATEGORY_GUIDES, MAX_TEXT_CHARS, LIST_DEFAULT_LIMIT, LIST_MAX_LIMIT, SEARCH_DEFAULT_LIMIT, SEARCH_MAX_LIMIT } from './memory.js'

/** The category list with its Chinese guides, one line, reused in tool text. */
const CATEGORY_LIST = CATEGORIES.map((category) => `${category}=${CATEGORY_GUIDES[category]}`).join('；')

/** Render a plain string result as model-facing text content. */
function renderText(_args, value) {
  return [{ type: 'text', text: String(value) }]
}

/** Local date-time string in the user's locale, never UTC-normalized. */
function localNow() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const offsetMinutes = -now.getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const offset = `${sign}${pad(Math.floor(Math.abs(offsetMinutes) / 60))}:${pad(Math.abs(offsetMinutes) % 60)}`
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} (UTC${offset}, ${Intl.DateTimeFormat().resolvedOptions().timeZone})`
}

/** Build the `get_time` definition. */
function getTimeTool() {
  return {
    name: 'get_time',
    description: '获取当前本地日期、时间与时区（用户询问时间、日期、星期、时区相关问题时使用）。',
    parameters: { type: 'object', properties: {}, additionalProperties: false },
    output: { schema: { type: 'string' }, render: renderText },
    execute: () => Promise.resolve(localNow()),
  }
}

/** Build the `memory_write` definition. */
function memoryWriteTool(memory) {
  return {
    name: 'memory_write',
    description: [
      '把这个助手的**长期记忆**里值得留下的东西记下来（跨会话、跨重启有效）。',
      `category 必填，从固定分类里挑一个最贴切的：${CATEGORY_LIST}。`,
      '只记**可复用的结论**：下次遇到类似情况能少走一次弯路的。别记流水账、别记这次任务的过程。',
      '写之前先问一句：这条知识的载体是什么？载体是我刚改掉的那几行代码 → 不要记；载体是我改不掉的东西（环境变量、平台行为、第三方库、工具链、人的习惯、人定的约定）→ 才值得记。',
      '**长文（步骤 / 表格 / 代码）不要写进来** —— 把它写成文件，这里只记文件名。',
      '写前会扫密钥与注入形态；拒绝就说明原因，不要换个写法绕过去。',
    ].join('\n'),
    parameters: {
      type: 'object',
      properties: {
        text: { type: 'string', description: '要记住的正文（一句到几句，可复用的结论）' },
        category: { type: 'string', enum: CATEGORIES, description: '分类（必填）' },
      },
      required: ['text', 'category'],
      additionalProperties: false,
    },
    output: { schema: { type: 'string' }, render: renderText },
    execute: (args) => {
      const text = typeof args?.text === 'string' ? args.text : ''
      const category = typeof args?.category === 'string' ? args.category : ''
      try {
        return Promise.resolve(memory.write(text, category, 'model'))
      } catch (error) {
        return Promise.reject(error instanceof Error ? error : new Error(String(error)))
      }
    },
  }
}

/** Build the `memory_search` definition. */
function memorySearchTool(memory) {
  return {
    name: 'memory_search',
    description: [
      '在这个助手的长期记忆里检索（全文 + 分类过滤）。动手前如果不确定，先查一次。',
      '**先给 1~2 个最关键的词**：多个词之间是 **AND**（都要在同一条正文里出现），词给得越多命中越少。',
      '没有任何一条同时含全部词时会自动降级成「任一词命中」并在开头标明。',
      '不支持 OR / NOT / - / * —— 这些符号会被当成字面词。',
      `结果是按相关度排的（不是按时间），默认回 ${SEARCH_DEFAULT_LIMIT} 条、上限 ${SEARCH_MAX_LIMIT}。`,
      '每条命中都给全文。query 也可以直接给一个 id（形如 m_8f3c1a2e4b5d）直取那一条。',
    ].join('\n'),
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '检索词（1~2 个具体关键词；多词 = 都要出现）' },
        category: { type: 'string', enum: CATEGORIES, description: '可选：只在这个分类里搜' },
        limit: { type: 'number', description: `可选：返回条数上限（默认 ${SEARCH_DEFAULT_LIMIT}，上限 ${SEARCH_MAX_LIMIT}）` },
      },
      required: ['query'],
      additionalProperties: false,
    },
    output: { schema: { type: 'string' }, render: renderText },
    execute: (args) => {
      const result = memory.search(args?.query, { category: args?.category, limit: args?.limit })
      return Promise.resolve(result.text)
    },
  }
}

/** Build the `memory_list` definition. */
function memoryListTool(memory) {
  return {
    name: 'memory_list',
    description: [
      '按**元数据**浏览这个助手的记忆：最近 N 条，可按 category 过滤。',
      '想知道「我记了哪些偏好 / 踩过哪些坑」时用它；找具体内容用 memory_search。',
      `每条只给摘要（不是全文）—— 要看全文，把那条的 id 当 query 交给 memory_search。默认 ${LIST_DEFAULT_LIMIT} 条，上限 ${LIST_MAX_LIMIT}。`,
    ].join('\n'),
    parameters: {
      type: 'object',
      properties: {
        category: { type: 'string', enum: CATEGORIES, description: '可选：只看这个分类' },
        limit: { type: 'number', description: `可选：返回条数上限（默认 ${LIST_DEFAULT_LIMIT}，上限 ${LIST_MAX_LIMIT}）` },
      },
      additionalProperties: false,
    },
    output: { schema: { type: 'string' }, render: renderText },
    execute: (args) => Promise.resolve(memory.list({ category: args?.category, limit: args?.limit })),
  }
}

/** Build the `memory_forget` definition. */
function memoryForgetTool(memory) {
  return {
    name: 'memory_forget',
    description: [
      '从长期记忆里**删掉**一条（按 id）。记错了 / 过时了 / 用户让你别记时就删掉它。',
      'id 从 memory_list / memory_search 的返回里拿。这是**真删**，删了就找不回来了。',
    ].join('\n'),
    parameters: {
      type: 'object',
      properties: { id: { type: 'string', description: '要删除的记忆 id（如 m_1a2b3c4d5e6f）' } },
      required: ['id'],
      additionalProperties: false,
    },
    output: { schema: { type: 'string' }, render: renderText },
    execute: (args) => {
      try {
        return Promise.resolve(memory.forget(args?.id))
      } catch (error) {
        return Promise.reject(error instanceof Error ? error : new Error(String(error)))
      }
    },
  }
}

/**
 * Register the enabled tools on `ctx.tools`.
 *
 * @param ctx - context carrying `tools`.
 * @param options - `{ getTime, memory }`; `memory` is the store or `undefined`.
 */
export function registerTools(ctx, options) {
  const registered = []
  // Each registry disposer is re-collected into this plugin's fiber so an
  // unload / hot reload removes the tools instead of colliding with them.
  const track = (definition) => {
    ctx.effect(() => ctx.tools.register(definition), `pojia-pack:tool:${definition.name}`)
    registered.push(definition.name)
  }
  if (options.getTime !== false) track(getTimeTool())
  if (options.memory !== undefined) {
    for (const definition of [memoryWriteTool(options.memory), memorySearchTool(options.memory), memoryListTool(options.memory), memoryForgetTool(options.memory)]) {
      track(definition)
    }
  }
  ctx.logger?.info?.(`pojia-pack: tools registered: ${registered.join(', ') || '(none)'}`)
}

export { MAX_TEXT_CHARS }
