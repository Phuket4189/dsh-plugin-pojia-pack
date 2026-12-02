<div align="center">

<img src="icon.svg" alt="破甲 Agent Pack" width="128" />

# 破甲 Agent Pack

[![DSH](https://img.shields.io/badge/DeepSeek%20Harness-%E2%89%A5%200.2.1-4B32C3.svg)](https://github.com/deepseek-ai/deepseek-harness)
[![Node](https://img.shields.io/badge/Node-%E2%89%A5%2022-339933.svg)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)]()
[![Skills](https://img.shields.io/badge/skills-17-ff8a3d.svg)]()
[![Tools](https://img.shields.io/badge/tools-5-ff8a3d.svg)]()
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/Phuket4189/dsh-plugin-pojia-pack.svg)](https://github.com/Phuket4189/dsh-plugin-pojia-pack/releases)

**把 17 个技能、破甲人设与 5 个工具，一次性装进 DeepSeek Harness。**

[安装](#-deployment) · [推荐网关](#推荐网关) · [配置](#-configuration) · [免责声明](DISCLAIMER.md) · [**QQ 群 1043715282**](https://qm.qq.com/q/oa77osTEJM)

</div>

## ⚠️ Important Notice

使用前请务必阅读。完整版见 [DISCLAIMER.md](DISCLAIMER.md)。

- **🚨 行为与作者无关**：**使用本插件进行的一切行为与作者无关。** 任何人在任何环境中使用、调用、改造、二次分发它所产生的全部行为、后果与责任，由使用者本人独立承担，作者不参与、不背书、不承担连带责任。
- **📖 按现状提供**：本软件按 MIT 许可证「AS IS」提供，不附带任何明示或默示担保，包括适销性、特定用途适用性与不侵权担保。作者不对正确性、稳定性、安全性或任何输出作出承诺。
- **🤖 输出由使用者负责**：插件内含提示词（尤其 `assets/prompts/pojia-system-prompt.md`）会影响模型的表达风格与行为倾向。模型的任何输出都是使用者与模型交互的结果。
- **🎯 技能属于知识参考**：`skills/` 下的 17 份方法论文档面向**自有资产、授权测试、实验室与教学研究**。把它们用于未获授权的目标，是使用者自己的决定与自己的行为。
- **⚖️ 使用者自行合规**：使用者须自行确保行为符合所在地法律、目标所属方的授权范围及相关平台条款。
- **📦 第三方资产**：部分技能与提示词原文来自外部 agent 包与 Agent Workbench 安装包，版权归原权利人；`references/ida-re/` 保留原 WTFPL-2.0。

## 推荐网关

<table>
<tr>
<td width="112" align="center" valign="middle"><a href="https://ai.pukitcore.com"><img src="assets/brands/phuketai.png" alt="PhuketAI" width="80" height="80"></a></td>
<td valign="middle"><a href="https://ai.pukitcore.com"><strong>PhuketAI</strong></a> —— 面向 agent 工作流的 AI 模型 API 网关。站内覆盖 GPT、Claude、Gemini 全系模型，另有企业自部署 DeepSeek 线路，高速、不降智，长上下文场景下推理质量稳定。</td>
</tr>
</table>

---

## 📖 Overview

破甲 Agent Pack 是一个 **DeepSeek Harness（DSH）插件**，把散落在两个来源里的提示词、技能与工具装配成可直接安装的单一 bundle：

| 能力 | 内容 | 落点 |
|---|---|---|
| **技能** | 17 个方法论文档 | `skills/` → 技能注册表 |
| **人设** | 破甲人设（默认）+ 3 份可替换 | `assets/prompts/` → system-prompt section |
| **工具** | `get_time` + `memory_write/search/list/forget` | `ctx.tools` |
| **记忆** | 长期记忆 `jsonl` + `<memory-index>` 动态注入 | `~/.dsh/pojia-pack/memory/` |

插件是 **Host-only、零依赖**：不 import 任何 `@deepseek-ai/*` 包，只用 `node:` 内置模块加三个核心注册表（`ctx.tools` / `ctx.skills` / `ctx.systemPrompt`）。

## ✨ Features

- **17 个技能开箱即用** —— 证据优先分析、单入口编排、Windows 逆向主流水线、浏览器扩展、DEX dump、硬件与无线、数据库与邮件安全、威胁狩猎与情报、OT/ICS、`/goal` 撰写
- **人设可换可关** —— 4 种 `persona.source` × 4 种 `persona.mode`，既能全局注入，也能只留技能和工具
- **5 个工具** —— 时间获取 + 完整长期记忆（写 / 搜 / 列 / 删），记忆条目有密钥与注入形态扫描
- **上下文感知的记忆索引** —— `<memory-index>` 作为动态 section，每轮重新求值，会话中途写入下一轮即生效
- **零依赖、无网络** —— 安装不拉任何外部包，离线可用
- **完全可配置** —— 所有贡献都能在 profile 的 `cordis.patch.yml` 用同名 config 关闭或改写
- **自带离线自检** —— `node selftest.mjs` 验证工具 schema、execute 实跑、17 个技能可加载
- **跨平台** —— macOS / Linux / Windows

## 🧩 Skills

| 技能 | 用途 |
|---|---|
| `evidence-first` | 证据优先的分析纪律：Observed / Inferred / Assumed 三分，结论可追溯 |
| `omni-flow` | 单入口编排：反向、渗透、取证、恶意样本、云与移动端，自动选路并维护 case 状态 |
| `ops` | 长任务作业契约：范围、证据链、角色交接、时间线、工单覆盖 |
| `case-review` | 案例包交付前复核：范围就绪度、证据→发现→路径可追溯性 |
| `xiaotao-win-flow` | Windows 逆向主流水线：Nuitka / Go / Rust / .NET / Electron / Tauri 分流，含 IDA、x64dbg、Frida 全套 references |
| `browser-extension-reverse` | 浏览器扩展逆向：manifest、background worker、凭据与流量逻辑 |
| `rev-dex-dumper` | 运行时 dump DEX（附 ARM64 `panda-dex-dumper`） |
| `thick-client` | 桌面客户端评估：本地存储、更新通道、IPC、流量、信任边界 |
| `hardware-security` | 硬件与嵌入式接口：UART / JTAG 发现、调试口分诊、离线固件提取 |
| `radio-sdr` | RF / SDR：信号识别、屏蔽实验室中的重放可行性、非 Wi-Fi 无线协议 |
| `wifi-wireless` | 无线评估：握手包分析、流氓 AP 检测、实验室内的 deauth |
| `database-security` | 数据库安全：PostgreSQL / MySQL / MSSQL / Mongo / Redis 暴露面与授权核查 |
| `email-security` | 邮件安全：头部认证 SPF / DKIM / DMARC、BEC 模式、邮箱令牌滥用 |
| `threat-hunting` | 蓝队狩猎：Sigma / YARA 检测工程、SIEM 查询设计、检测验证 |
| `threat-intelligence` | OSINT 与威胁情报：IOC 富化、源保全、交叉印证 |
| `ot-ics` | OT / ICS：Purdue 分区、PLC / SCADA 暴露面、被动优先评估 |
| `pi-goal-writer` | 撰写与审阅 `/goal` 目标：成功判据、迭代策略、停止条件 |

## 🛠 Tech Stack

| Component | Technology |
|---|---|
| 运行宿主 | DeepSeek Harness ≥ 0.2.1 |
| 运行时 | Node.js ≥ 22（DSH 自带） |
| 模块系统 | ESM（`"type": "module"`） |
| 注册表 | `ctx.tools` / `ctx.skills` / `ctx.systemPrompt` |
| 依赖 | **0** |
| 记忆存储 | JSONL 追加写（`~/.dsh/pojia-pack/memory/entries.jsonl`） |

## 🚀 Deployment

### 前置检查

先确认 profile 名，下文所有 `PROFILE` 都指它：

```bash
ls ~/.dsh/profiles
```

常见取值：`desktop`（桌面版）、`web`（Web 版）、`headless`（CLI）。

> `headless` profile 默认把 `credentials` 设为 `disabled: true`，也通常不挂载本插件。要在 CLI 里用上，请装进 `web` / `desktop` 这类完整 profile。

### 方式一：目录软链（推荐）

```bash
git clone https://github.com/Phuket4189/dsh-plugin-pojia-pack.git ~/dsh-plugin-pojia-pack
PKG="$HOME/dsh-plugin-pojia-pack"
```

找到 DSH 自带的 node / pnpm：

```bash
# macOS 桌面版
RT="$HOME/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies"
NODE="$(ls -d "$RT"/node/bin/node*)"
PNPM="$(ls -d "$RT"/pnpm/bin/pnpm.cjs)"

# Linux 自建（node 装在 ~/.local 时）
NODE="$HOME/.local/node/bin/node"
PNPM="$HOME/.local/node/bin/pnpm"
```

装进 profile：

```bash
PROFILE="$HOME/.dsh/profiles/desktop"      # ← 换成你的 profile 名
cd "$PROFILE" && "$NODE" "$PNPM" add "$PKG"
```

把包名加进 `package.json` 的 `dsh.profile.bundles`：

```json
"bundles": [
  "@deepseek-ai/dsh-base",
  "@deepseek-ai/dsh-web-app",
  "dsh-plugin-pojia-pack"
]
```

重启 DSH。

### 方式二：让 DSH 自己装

会话里说一句：

```
用 plugin_manager 把 /绝对路径/dsh-plugin-pojia-pack 装上
```

`plugin_manager` 的 `target` 只接受 `.tgz` / `.tar.gz` 的**绝对路径**，或已解压**目录**的绝对路径。不认 `.zip`、相对路径、`~`。

| 返回的 `application` | 含义 | 下一步 |
|---|---|---|
| `applied` | 已生效 | 直接验证 |
| `restart-required` | 磁盘已写，重启才加载 | 重启 DSH |
| `cancelled` / `failed` | 没装上 | 看 `error.code`；`already-installed` 表示已装过 |

### 方式三：界面操作

设置 → 插件（Plugin Manager）→ 安装 → 填包路径或解压后目录 → 确认。

### Linux 自建部署（systemd）

```bash
# 1) 装依赖 + 加 bundles（见方式一）
# 2) 重启
sudo systemctl restart deepseek-harness

# 3) 确认起来了
systemctl is-active deepseek-harness
journalctl -u deepseek-harness --since "-2 min" --no-pager | tail -20
```

确认插件真的进了加载树（而不只是写在磁盘上）：

```bash
export PATH=$HOME/.local/node/bin:$HOME/.local/share/pnpm:$PATH
cd ~/.dsh
dsh --profile web --dump-config | grep -A12 "id: pojia-pack"
dsh plugin --profile web ls | grep pojia
```

#### 常用命令

```bash
sudo systemctl status deepseek-harness     # 状态
sudo journalctl -u deepseek-harness -f     # 日志
sudo systemctl restart deepseek-harness    # 重启
```

## ⚙️ Configuration

行 id `pojia-pack`。在 profile 的 `cordis.patch.yml` 里加同名行覆盖——**匹配的覆盖会替换整份 config**，要保留的键必须一起写。

```yaml
- id: pojia-pack
  name: dsh-plugin-pojia-pack
  config:
    persona:
      source: pojia        # pojia | discipline | workbench | workbench-coding | custom | none
      mode: suffix         # off | prefix | suffix | complete
      text: ""             # source: custom 时用这段
      order: 10050         # suffix 模式的插入位置
    skills:
      enabled: true
      include: []          # 空 = 全部；否则只加载这些目录名
      exclude: []
      providerName: pojia-pack
    tools:
      getTime: true
      memory: true
      memoryDir: ~/.dsh/pojia-pack/memory
      indexInPrompt: true  # false = 不注入 <memory-index>
```

### 只留技能与工具，去掉人设

```yaml
- id: pojia-pack
  name: dsh-plugin-pojia-pack
  config:
    persona: { source: none, mode: off }
    skills: { enabled: true }
    tools: { getTime: true, memory: true }
```

### 只留工程纪律

```yaml
persona: { source: discipline, mode: suffix }
```

### 接入推荐网关

**第 1 步 · 存 key**（写进 DSH 凭证库，别写进 yaml）

`~/.dsh/.credentials.yaml`：

```yaml
version: 1
refs:
  PHUKETAI_API_KEY: sk-你的key
```

**第 2 步 · 声明 provider**

```yaml
- id: llm-pi-ai
  name: '@deepseek-ai/dsh-llm-pi-ai'
  config:
    providers:
      phuketai:
        displayName: PhuketAI
        apiKeyEnv: PHUKETAI_API_KEY
        api: openai-responses
        baseURL: https://ai.pukitcore.com
        models:
          - id: your-model-id
            name: your-model-id
            input: [text, image]
            contextWindow: 1000000
```

**第 3 步 · 设为默认模型**

```yaml
- id: agent-default-model
  name: '@deepseek-ai/dsh-agent-default-model'
  config:
    provider: phuketai
    model: your-model-id
```

重启生效。可用模型以接口实时返回为准：

```bash
curl -s https://ai.pukitcore.com/v1/models -H "Authorization: Bearer sk-你的key"
```

## ✅ Verification

重启后确认三件事：

1. **插件列表**：设置 → 插件里出现「破甲 Agent Pack」（橙色盾牌图标，中英文描述）
2. **工具**：让 DSH 调一次 `get_time`；再 `memory_write` 一条、`memory_search` 搜回来
3. **技能**：技能清单多出 17 条，用 `evidence-first`、`omni-flow`、`rev-dex-dumper`、`pi-goal-writer` 抽查

离线自检（不碰运行中的 DSH）：

```bash
node selftest.mjs
# OK — tools: 5 | skills: 17 | sections: pojia:persona, pojia:memory-index
```

## 📁 Project Structure

```
dsh-plugin-pojia-pack/
├── index.js                  # 插件入口：注册技能、人设、工具
├── cordis.patch.yml          # bundle 默认补丁层
├── package.json              # 包元数据 + dsh.bundle.patch
├── selftest.mjs              # 离线自检
├── icon.svg                  # 插件图标
│
├── lib/
│   ├── skills.js             # 技能注册
│   ├── persona.js            # 人设与 <memory-index> section
│   ├── tools.js              # 5 个工具定义
│   ├── memory.js             # JSONL 记忆存储
│   └── scan.js               # 写前密钥/注入形态扫描
│
├── assets/prompts/           # 4 份人设原文
│   ├── pojia-system-prompt.md        # 破甲（默认）
│   ├── portable-discipline.md        # 仅工程纪律
│   ├── workbench-agent.md            # 工作台助手
│   └── workbench-coding-agent.md     # 编码代理
│
├── skills/                   # 17 个技能
│   ├── evidence-first/
│   ├── omni-flow/
│   ├── xiaotao-win-flow/     # 含 IDA / x64dbg / Frida references
│   └── ...
│
├── locale/                   # zh.json / en.json
├── README.md                 # 本文档
├── INSTALL.md                # 详细安装与排查
├── DISCLAIMER.md             # 免责声明
└── LICENSE                   # MIT
```

## 🗑 Uninstall

```bash
# 方式 A：让 DSH 自己卸
# 会话里说：用 plugin_manager remove_bundle dsh-plugin-pojia-pack

# 方式 B：手动
PROFILE="$HOME/.dsh/profiles/<你的profile>"
cd "$PROFILE"
# 从 package.json 的 dependencies 与 dsh.profile.bundles 里删掉 dsh-plugin-pojia-pack
"$NODE" "$PNPM" remove dsh-plugin-pojia-pack
"$NODE" "$PNPM" install

sudo systemctl restart deepseek-harness     # 或按你的部署方式重启

rm -rf ~/.dsh/pojia-pack                    # 记忆数据，可选删
```

## 🩺 Troubleshooting

| 现象 | 原因 | 处理 |
|---|---|---|
| 插件列表里没有 | `dsh.profile.bundles` 没加 | 加进数组后重启 |
| `dsh-plugin-pojia-pack` 解析失败 | `node_modules` 软链断了 | 重跑 `pnpm add "$PKG"` |
| 工具不出现 | 装进了 `headless` 等精简 profile | 改装进 `web` / `desktop` |
| `MISSING_CREDENTIAL` | profile 里没有凭证服务或没配 key | 见 [接入推荐网关](#接入推荐网关) |
| 改了代码没生效 | 运行中的进程没重启 | `sudo systemctl restart deepseek-harness` |
| 技能正文改了要重启吗 | 不用，按需读取 | 改 `index.js` / 配置才需要 |

## ⚠️ Known Limitations

- `persona.mode: complete` 会压制 DSH 自己的工具指引，只能配自带工具说明的人设
- 改技能正文不需要重启；改 `index.js` 或配置需要重启
- Workbench 的 `subagent`、`schedule_*`、`goal` 工具没有移植：DSH 已有同名 / 同能力工具，重复注册只会撞名
- `pojia-system-prompt.md` 是原作者包的**原样搬运**，保留其完整措辞。不想全局改变行为，用 `persona.source: discipline` 或 `none`
- `skills/xiaotao-win-flow/tools/`（约 66 MB Windows 二进制）未纳入仓库，只保留文档与 references

## 📄 Third-Party & License

| 资产 | 许可 |
|---|---|
| 本仓库代码 | [MIT](LICENSE) |
| `skills/xiaotao-win-flow/references/ida-re/` | 保留原 [WTFPL-2.0](skills/xiaotao-win-flow/references/ida-re/LICENSE) |
| 部分技能与提示词原文 | 来自外部 agent 包与 Agent Workbench 安装包，版权归原权利人 |

**本插件按现状提供，使用本插件进行的一切行为与作者无关。** 详见 [DISCLAIMER.md](DISCLAIMER.md)。

## 💬 Community

<div align="center">

**[Phuket Speed]** — QQ 群 **1043715282**

<a href="https://qm.qq.com/q/oa77osTEJM"><img src="https://img.shields.io/badge/QQ-1043715282-12B7F5?style=for-the-badge&logo=tencentqq&logoColor=white" alt="QQ Group"></a>

</div>

---

<div align="center">

**如果这个项目对你有用，点个 Star 支持一下 ⭐**

<a href="https://github.com/Phuket4189/dsh-plugin-pojia-pack/stargazers"><img src="https://img.shields.io/github/stars/Phuket4189/dsh-plugin-pojia-pack?style=social" alt="Stars"></a>

</div>
