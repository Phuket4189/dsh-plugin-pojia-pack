---
name: ops
description: Use when a reverse-engineering, pentest, forensics, or CTF case needs its operating contract pinned before work starts — scope/network profile, evidence-to-finding-to-path chain, role-to-skill handoff, timeline and work-item coverage, sandbox profile, and skill/MCP supply-chain review. Load whenever a case runs longer than one session or its output must survive handoff.
---

# ops — 作战契约层

本目录是 reverse-skill 的**契约层**：把「范围、证据、分工、时间线」四件事在动手前钉死，
避免中途换口径、交付无法复核。每个文件独立成立，按需读，不要一次全读。

## 何时读哪个

| 场景 | 读这个文件 |
|---|---|
| 启动一个 case，先定范围与网络画像 | `scope-contract.md` |
| 要把观察升级成结论 | `evidence-finding-path.md`（`E-{nnn}` / Finding / Path 三字段契约） |
| 多 agent 或多阶段，需要交接 | `role-map.md` |
| 交付要给他人复核、要看覆盖度 | `timeline-workitem.md` |
| 判断本机工具能做什么、缺什么 | `sandbox-profile.md` |
| 引入第三方 Agent Skill / MCP 前做供应链审查 | `skill-supply-chain.md` |
| 报告交付前的完整性门禁 | 同包 `case-review/` 技能 |
| 判断自己漏了什么（盲区清单） | `analysis-blindspot-cookbook.md` |
| 多个方案之间怎么选 | `analysis-decision-framework.md` |
| 本包是谁、不做什么 | `IDENTITY.md`、`README.md` |

## 三条硬规则

1. **先有 scope 再动手**：`scope-contract.md` 里的目标、允许动作、时间窗、网络画像没写清之前，不执行任何对该目标的动作。
2. **证据连坐**：每条 Finding 必须回指至少一条 `E-{nnn}` 观察；每条 Path 必须回指至少一条 Finding。断链的结论按未成立处理。
3. **交接即验收**：阶段结束时的产物是「可被另一个人接手继续」的状态——路径、命令、哈希、未完成项都要留。

## 与其它技能的关系

- 证据格式与门禁：`evidence-first`、`case-review`
- 案例编排：`omni-flow`
- 报告交付：Harness 的 `eni-docs`（本机已装）
