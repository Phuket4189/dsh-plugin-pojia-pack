# 安装说明

`dsh-plugin-pojia-pack` 0.1.0 —— 破甲 agent 包的提示词与工具、`get_time` 与长期记忆工具。

> **使用本插件进行的一切行为与作者无关。** 详见 [DISCLAIMER.md](DISCLAIMER.md)。

| 项 | 值 |
|---|---|
| 运行要求 | DeepSeek Harness **≥ 0.2.1**；Node **≥ 22**（DSH 自带，不用另装） |
| 依赖 | 无。Host-only，零 npm 依赖，不联网 |
| 平台 | macOS / Linux / Windows |
| 磁盘 | 源码约 3.7 MB，安装后软链或复制均可 |

---

## 0. 先确认你的 profile 名

DSH 的所有插件都装进某个 **profile**。先看有哪些：

```bash
ls ~/.dsh/profiles
```

常见取值：`desktop`（桌面版）、`web`（Web 版）、`headless`（CLI）。

**下文所有 `PROFILE` 都指这里查出来的名字**，请按实际替换。

> 注意：`headless` profile 默认把 `credentials` 插件设为 `disabled: true`，也通常不挂载本插件。
> 要在 CLI 里用上本插件，请把它装进 `web` / `desktop` 这类完整 profile。

---

## 1. 三种装法

### 装法一：目录软链（推荐，改代码即时生效）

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

然后把包名加进 `package.json` 的 `dsh.profile.bundles` 数组：

```json
"bundles": [
  "@deepseek-ai/dsh-base",
  "@deepseek-ai/dsh-web-app",
  "dsh-plugin-pojia-pack"
]
```

重启 DSH 生效。

### 装法二：让 DSH 自己装

会话里说一句：

```
用 plugin_manager 把 /绝对路径/dsh-plugin-pojia-pack 装上
```

`plugin_manager` 的 `target` 只接受两种本地形态：

| 形态 | 怎么给 |
|---|---|
| `.tgz` / `.tar.gz` | 直接给**绝对路径**，例如 `/home/x/Downloads/dsh-plugin-pojia-pack-0.1.0.tgz` |
| 已解压目录 | 给**目录绝对路径**（软链安装） |

不认 `.zip`、不认相对路径（`./xxx` 会被拒）、不认 `~`。

返回的 `application` 字段：

| 值 | 含义 | 下一步 |
|---|---|---|
| `applied` | 已生效 | 直接验证 |
| `restart-required` | 磁盘已写，**重启 DSH** 才加载 | 重启 |
| `cancelled` / `failed` | 没装上 | 看 `error.code` 与 `nextStep`；`already-installed` 表示已装过 |

### 装法三：界面操作

设置 → 插件（Plugin Manager）→ 安装 / Install bundle → 填包路径或解压后目录 → 确认。
以界面给出的 `application` 状态为准。

---

## 2. Linux 自建部署（systemd）

DSH 用 systemd 托管时（常见于云服务器），**改完 profile 必须重启服务**，因为 bundles 列表在启动期合成。

```bash
# 1) 装依赖 + 加 bundles（见装法一）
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
```

应该能看到：

```yaml
- id: pojia-pack
  name: dsh-plugin-pojia-pack
  config:
    persona:
      source: pojia
      mode: suffix
    ...
```

再确认包已被认识：

```bash
dsh plugin --profile web ls | grep pojia
# dsh-plugin-pojia-pack@link:... 
```

---

## 3. 装完怎么验

1. **插件列表**：设置 → 插件里出现「破甲 Agent Pack」（橙色盾牌图标，中英文描述）。
2. **技能**：技能清单里多出 17 条，用 `evidence-first`、`omni-flow`、`rev-dex-dumper`、`pi-goal-writer` 抽查。
3. **工具**：让 DSH 调一次 `get_time`；再让它 `memory_write` 一条、`memory_search` 搜回来。
4. **离线自检**（在源码目录里，不碰运行中的 DSH）：

```bash
node selftest.mjs
# 期望最后一行：OK — tools: 5 | skills: 17 | sections: pojia:persona, pojia:memory-index
```

---

## 4. 装完会改变什么（要提前知道）

- **默认会往系统提示词追加「破甲」人设**（`persona.mode: suffix`）。
  不想让全局行为变调，覆盖成下面这样：

```yaml
# ~/.dsh/profiles/<你的profile>/cordis.patch.yml
- id: pojia-pack
  name: dsh-plugin-pojia-pack
  config:
    persona: { source: none, mode: off }
    skills: { enabled: true }
    tools: { getTime: true, memory: true }
```

- 想留「工程纪律」而不留人设：`persona: { source: discipline, mode: suffix }`。
- 记忆数据落在 `~/.dsh/pojia-pack/memory/entries.jsonl`，可直接删。
- 第三方内容：部分技能与提示词原文来自外部 agent 包与 Agent Workbench 安装包，
  版权归原权利人；本插件只做搬运与适配。

---

## 5. 卸载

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

---

## 6. 排查

| 现象 | 原因 | 处理 |
|---|---|---|
| 插件列表里没有 | `dsh.profile.bundles` 没加 | 加进数组后重启 |
| `dsh-plugin-pojia-pack` 解析失败 | `node_modules` 软链断了 | 重跑 `pnpm add "$PKG"` |
| 工具不出现 | 装进了 `headless` 等精简 profile | 改装进 `web` / `desktop` |
| `MISSING_CREDENTIAL` | profile 里没有凭证服务或没配 key | 见 README §3 接入中转站 |
| 改了代码没生效 | 运行中的进程没重启 | `sudo systemctl restart deepseek-harness` |
| 技能正文改了要重启吗 | 不用，按需读取 | 改 `index.js` / 配置才需要 |
