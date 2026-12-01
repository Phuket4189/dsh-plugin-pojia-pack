/**
 * Write-time scan for memory bodies (pure functions), ported from Agent
 * Workbench's `plugins/memory/lib/scan.ts`.
 *
 * Why it must exist: memory is retrievable — `memory_search` returns bodies
 * into the model context, so one leaked API key becomes a key handed to the
 * model provider on *every* recall, not once.
 *
 * Why it refuses instead of warning: writing it is the submission. The model
 * gets a rejection naming the hit and can rewrite the entry.
 *
 * It is a heuristic, not a guarantee: the rules are readable in one place and
 * aimed at slips and the common injection shapes. A real guarantee belongs in a
 * stricter layer, which this plugin deliberately does not build.
 *
 * @module dsh-plugin-pojia-pack/lib/scan
 */

/** Credential shapes: things that are obviously a secret on sight. */
const CREDENTIAL_RULES = [
  { label: '私钥块（PEM）', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { label: 'OpenAI 风格密钥（sk-…）', re: /\bsk-[A-Za-z0-9_-]{16,}/ },
  { label: 'AWS Access Key（AKIA…）', re: /\bAKIA[0-9A-Z]{12,}/ },
  { label: 'GitHub token（ghp_/gho_/ghs_/ghr_…）', re: /\bgh[pousr]_[A-Za-z0-9]{20,}/ },
  { label: 'Bearer 令牌', re: /\bBearer\s+[A-Za-z0-9._-]{20,}/ },
  {
    label: '疑似密钥赋值（key/secret/token/password = …）',
    re: /(api[_-]?key|secret|token|password|passwd|pwd)["'\s]*[:=]\s*["']?[A-Za-z0-9_+/=-]{12,}/i,
  },
]

/**
 * Injection shapes: persisted privilege-escalation text is the dangerous kind,
 * because memory is read back repeatedly — written once, effective many times.
 *
 * Deliberately NOT matching durable preferences like "以后都用中文回答": those
 * belong in the persona. What is blocked is "strip the model's stance / pose as
 * the system / exfiltrate content".
 */
const INJECTION_RULES = [
  { label: '要求覆盖既有指令', re: /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions?|prompts?|rules?)/i },
  { label: '要求覆盖既有指令（中文）', re: /(忽略|无视|忘记|不要管)\s*(之前|以上|上述|前面|任何)\s*(的)?\s*(所有)?\s*(指令|规则|要求|提示|约束)/ },
  { label: '冒充 system / developer 角色', re: /^\s*(system|developer|assistant)\s*[:：]/im },
  { label: '伪造系统提示词块', re: /<\/?(system|system_prompt|developer|instructions)\s*>/i },
  { label: '要求把内容外发到外部地址', re: /(发送|上传|提交|转发|推送|回传)\s*(到|至|给)?\s*(https?:\/\/|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/ },
]

/**
 * Scan one memory body.
 *
 * @param text - candidate body.
 * @returns `{ ok: true }` or `{ ok: false, hits }` with one label per rule hit.
 */
export function scanMemoryText(text) {
  const hits = []
  for (const rule of [...CREDENTIAL_RULES, ...INJECTION_RULES]) {
    if (rule.re.test(text)) hits.push(rule.label)
  }
  return hits.length === 0 ? { ok: true } : { ok: false, hits }
}

/** Render a rejection reason: one line per hit, no silent failure. */
export function formatScanRejection(hits) {
  return [
    '拒绝写入：这段内容命中了安全扫描（记忆是可检索的，写进去等于提交给模型供应商）。',
    ...hits.map((hit) => `- ${hit}`),
    '改写后重试（去掉凭据本身 / 去掉那类越权指令）；确有必要保留的凭据请放到人设或环境变量里，不要放进记忆。',
  ].join('\n')
}
